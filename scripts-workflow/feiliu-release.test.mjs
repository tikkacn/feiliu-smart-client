import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { test } from 'node:test'
import { selectArmInstaller } from './feiliu-arm-runner.mjs'
import { fileDigest } from './feiliu-installers.mjs'
import { publishInstallers } from './feiliu-publish.mjs'
import { reconcileRelease } from './feiliu-release-state.mjs'
import { applyForkSettings, checkLockDiff } from './feiliu-sync.mjs'

const tag = 'v2.5.11'
const commit = '1'.repeat(40)
const core = { info() {}, warning() {} }
const context = {
  repo: { owner: 'example', repo: 'fork' },
  ref: 'refs/heads/dev',
  payload: { repository: { default_branch: 'dev' } },
}

function state({ pinned = false, release, attempts = [], dispatchError } = {}) {
  const calls = []
  const releases = () => (release ? [release] : [])
  const runs = () => attempts
  const github = {
    paginate: {
      async *iterator(method) {
        yield { data: method() }
      },
    },
    rest: {
      repos: {
        listReleases: releases,
        async getCommit() {
          throw Object.assign(new Error('No commit found for SHA'), {
            status: 422,
          })
        },
      },
      git: {
        async getRef({ ref }) {
          assert.equal(ref, 'tags/' + tag)
          if (!pinned)
            throw Object.assign(new Error('missing tag'), { status: 404 })
          return { data: { object: { type: 'commit', sha: commit } } }
        },
        async createRef({ sha }) {
          assert.equal(sha, commit)
          pinned = true
          calls.push('create-tag')
        },
      },
      actions: {
        listWorkflowRuns: runs,
        async createWorkflowDispatch({ inputs }) {
          assert.equal(inputs.mode, 'release')
          calls.push('dispatch')
          if (dispatchError) {
            dispatchError = null
            throw new Error('dispatch timed out')
          }
          return { data: { workflow_run_id: 42 } }
        },
      },
    },
  }
  return { github, calls }
}

function sync(github) {
  return reconcileRelease({
    github,
    context,
    core,
    tag,
    commit,
    checkSource: (sha) => assert.equal(sha, commit),
  })
}

test('a failed dispatch is retried without creating or moving the existing tag', async () => {
  const { github, calls } = state({ dispatchError: true })
  await assert.rejects(sync(github), /dispatch timed out/)
  await sync(github)
  assert.deepEqual(calls, ['create-tag', 'dispatch', 'dispatch'])
})

test('a tag lookup validation error cannot trigger tag creation', async () => {
  const { github, calls } = state()
  github.rest.git.getRef = async () => {
    throw Object.assign(new Error('invalid ref'), { status: 422 })
  }
  await assert.rejects(sync(github), /invalid ref/)
  assert.deepEqual(calls, [])
})

test('a draft is retried after cancellation and existing active releases are left running', async () => {
  const attempt = {
    display_title: `Feiliu ${tag} release`,
    status: 'completed',
    conclusion: 'cancelled',
  }
  const release = { tag_name: tag, draft: true, target_commitish: commit }
  const aborted = state({ pinned: true, release, attempts: [attempt] })
  await sync(aborted.github)
  assert.deepEqual(aborted.calls, ['dispatch'])
  const active = state({
    pinned: true,
    release,
    attempts: [
      {
        ...attempt,
        status: 'in_progress',
        created_at: new Date().toISOString(),
      },
    ],
  })
  await sync(active.github)
  assert.deepEqual(active.calls, [])
  const exhausted = state({
    pinned: true,
    release,
    attempts: [attempt, attempt, attempt],
  })
  await assert.rejects(sync(exhausted.github), /needs intervention/)
  assert.deepEqual(exhausted.calls, [])
})

test('an Intel artifact releases the ARM wait after three missing runner checks', async () => {
  let time = 0
  const calls = []
  const ready = 'Upload verified installers'
  const github = {
    rest: {
      actions: {
        async createWorkflowDispatch({ inputs }) {
          calls.push([inputs.mode, time])
          return {
            data: { workflow_run_id: inputs.mode === 'arm-native' ? 10 : 20 },
          }
        },
        async getWorkflowRun() {
          return { data: { status: 'in_progress' } }
        },
        async listJobsForWorkflowRun({ run_id }) {
          return {
            data: {
              jobs: [
                {
                  name: 'Build Apple Silicon installer',
                  runner_id: run_id === 10 ? 0 : 20,
                  steps:
                    run_id === 10
                      ? []
                      : [{ name: ready, conclusion: 'success' }],
                },
              ],
            },
          }
        },
        async listWorkflowRunArtifacts() {
          return {
            data: {
              artifacts: [
                {
                  id: 7,
                  name: 'arm-intel',
                  expired: false,
                  size_in_bytes: 50,
                  digest: 'sha256:' + 'e'.repeat(64),
                  created_at: new Date(time).toISOString(),
                },
              ],
            },
          }
        },
        async cancelWorkflowRun({ run_id }) {
          calls.push(['stop', run_id])
        },
      },
    },
  }
  const selected = await selectArmInstaller({
    github,
    context,
    core,
    tag,
    preview: true,
    now: () => time,
    wait: async (milliseconds) => {
      time += milliseconds
    },
  })
  assert.equal(selected.artifact.id, 7)
  assert.deepEqual(calls, [
    ['arm-native', 0],
    ['arm-intel', 360000],
    ['stop', 10],
  ])
})

test('a failed run on the current workflow revision reuses successful jobs', async () => {
  const attempt = {
    id: 33,
    display_title: `Feiliu ${tag} release`,
    status: 'completed',
    conclusion: 'failure',
    head_sha: commit,
    run_attempt: 1,
  }
  const { github, calls } = state({ pinned: true, attempts: [attempt] })
  github.request = async (route, { run_id }) => {
    assert.match(route, /rerun-failed-jobs$/)
    assert.equal(run_id, 33)
    calls.push('failed-jobs')
  }
  await sync(github)
  assert.deepEqual(calls, ['failed-jobs'])
  attempt.run_attempt = 3
  await assert.rejects(sync(github), /needs intervention/)
  assert.deepEqual(calls, ['failed-jobs'])
})

test('published versions skip all upload work, even on explicit reruns', async () => {
  const { github, calls } = state({ release: { tag_name: tag, draft: false } })
  await sync(github)
  await publishInstallers({
    github,
    context,
    core,
    tag,
    commit,
    preview: false,
  })
  assert.deepEqual(calls, [])
})

function stageFixture() {
  const root = mkdtempSync(join(tmpdir(), 'feiliu-stage-test-'))
  const specs = {
    'windows-x86_64': ['x64-setup.exe'],
    'darwin-x86_64': ['x64.dmg', 'x64.app.tar.gz'],
    'darwin-aarch64': ['aarch64.dmg', 'aarch64.app.tar.gz'],
  }
  const directories = {}
  for (const [platform, suffixes] of Object.entries(specs)) {
    const directory = join(root, platform)
    mkdirSync(directory)
    directories[platform] = directory
    const files = suffixes.map((suffix) => {
      const name = `Clash.Verge_${tag.slice(1)}_${suffix}`
      const data = Buffer.from(name)
      writeFileSync(join(directory, name), data)
      return { name, size: data.length, sha256: fileDigest(data) }
    })
    writeFileSync(
      join(directory, 'checksums.json'),
      JSON.stringify({ tag, commit, platform, files }),
    )
  }
  return directories
}

test('the publication preview accepts a complete set and rejects a replaced file', async () => {
  const directories = stageFixture()
  const request = {
    github: {},
    context,
    core,
    tag,
    commit,
    directories,
    preview: true,
  }
  await publishInstallers(request)
  writeFileSync(
    join(directories['darwin-aarch64'], 'Clash.Verge_2.5.11_aarch64.dmg'),
    'changed',
  )
  await assert.rejects(publishInstallers(request), /failed digest validation/)
})

test('only a draft can receive verified files and its pinned tag governs the commit', async () => {
  const assets = []
  const draft = {
    id: 17,
    draft: true,
    tag_name: tag,
    target_commitish: 'dev',
    assets,
  }
  const history = []
  const github = {
    paginate: {
      async *iterator(method) {
        yield { data: method() }
      },
    },
    rest: {
      issues: { listForRepo: () => [] },
      git: {
        async getRef() {
          return { data: { object: { type: 'tag', sha: '2'.repeat(40) } } }
        },
      },
      repos: {
        listReleases: () => [draft],
        async getLatestRelease() {
          return { data: { tag_name: 'v2.5.10' } }
        },
        async getCommit() {
          return { data: { sha: commit } }
        },
        async getRelease() {
          return { data: draft }
        },
        async uploadReleaseAsset({ name, data }) {
          assert.equal(draft.draft, true)
          const asset = {
            name,
            size: data.length,
            digest: 'sha256:' + fileDigest(data),
            state: 'uploaded',
          }
          assets.push(asset)
          history.push(name)
          return { data: asset }
        },
        async updateRelease() {
          assert.equal(assets.length, 6)
          draft.draft = false
          history.push('publish')
          return { data: draft }
        },
      },
    },
  }
  const directories = stageFixture()
  const request = {
    github,
    context,
    core,
    tag,
    commit,
    directories,
    preview: false,
  }
  await publishInstallers(request)
  await publishInstallers(request)
  assert.equal(history.length, 7)
  assert.deepEqual(history.slice(-2), ['feiliu-release.json', 'publish'])
})

test('upstream settings changes cannot restore the upstream updater or replace extra fork edits', () => {
  const path = 'src-tauri/tauri.conf.json'
  const base = {
    version: '2.5.10',
    identifier: 'original',
    bundle: { createUpdaterArtifacts: true },
    plugins: { updater: { endpoints: ['old'] }, other: {} },
  }
  const fork = {
    version: '2.5.10',
    identifier: 'io.github.tikkacn.feiliu-smart-client',
    bundle: { createUpdaterArtifacts: false },
    plugins: { other: {} },
  }
  const incoming = {
    ...base,
    version: '2.6.0',
    plugins: { updater: { endpoints: ['new'] }, other: { newFeature: true } },
  }
  assert.deepEqual(applyForkSettings(path, base, fork, incoming), {
    ...fork,
    version: '2.6.0',
    plugins: { other: { newFeature: true } },
  })
  assert.equal(
    applyForkSettings(path, base, { ...fork, local: true }, incoming),
    undefined,
  )
  assert.equal(
    applyForkSettings('src-tauri/src/feat/profile.rs', base, fork, incoming),
    undefined,
  )
})

test('regenerating a conflicted lock rejects new package resolutions', () => {
  checkLockDiff('Cargo.lock', '- "tauri-plugin-updater",\n+ "regex",')
  assert.throws(
    () => checkLockDiff('Cargo.lock', '+version = "1.2.3"'),
    /Unexpected dependency/,
  )
  assert.throws(
    () => checkLockDiff('pnpm-lock.yaml', '+        version: 9.0.0'),
    /Unexpected dependency/,
  )
})
