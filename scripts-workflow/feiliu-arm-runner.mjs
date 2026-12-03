import { setTimeout } from 'node:timers/promises'
import { dispatchRelease } from './feiliu-release-state.mjs'

const workerJob = 'Build Apple Silicon installer'
const uploadStep = 'Upload verified installers'
const interval = 2 * 60 * 1000
const deadline = 110 * 60 * 1000

async function observe(github, repo, runId, mode) {
  const { data: run } = await github.rest.actions.getWorkflowRun({
    ...repo,
    run_id: runId,
  })
  const {
    data: { jobs },
  } = await github.rest.actions.listJobsForWorkflowRun({
    ...repo,
    run_id: runId,
    filter: 'latest',
    per_page: 100,
  })
  const job = jobs.find((entry) => entry.name === workerJob)
  const runnerAssigned = Boolean(job?.runner_id || job?.runner_name)
  const uploaded = job?.steps?.some(
    (step) => step.name === uploadStep && step.conclusion === 'success',
  )
  if (!uploaded) {
    return { runId, runnerAssigned, completed: run.status === 'completed' }
  }
  const {
    data: { artifacts },
  } = await github.rest.actions.listWorkflowRunArtifacts({
    ...repo,
    run_id: runId,
    name: mode,
    per_page: 100,
  })
  const artifact = artifacts.find(
    (entry) =>
      entry.name === mode &&
      !entry.expired &&
      entry.size_in_bytes > 0 &&
      /^sha256:[0-9a-f]{64}$/.test(entry.digest),
  )
  return {
    runId,
    runnerAssigned,
    completed: run.status === 'completed',
    artifact,
  }
}

export async function selectArmInstaller({
  github,
  context,
  core,
  tag,
  preview,
  wait = setTimeout,
  now = Date.now,
}) {
  const { repo } = context
  const ref = context.ref.replace(/^refs\/heads\//, '')
  const start = now()
  const native = await dispatchRelease(
    github,
    repo,
    ref,
    tag,
    'arm-native',
    preview,
  )
  core.info(`Selected ARM workflow run ${native}`)
  let intel
  let missed = 0
  while (now() - start < deadline) {
    await wait(interval)
    const arm = await observe(github, repo, native, 'arm-native')
    const fallback = intel && (await observe(github, repo, intel, 'arm-intel'))
    const ready = [arm, fallback].filter((entry) => entry?.artifact)
    if (ready.length) {
      ready.sort(
        (left, right) =>
          Date.parse(left.artifact.created_at) -
          Date.parse(right.artifact.created_at),
      )
      const [installer] = ready
      const other = installer.runId === native ? fallback : arm
      if (other && !other.completed && !other.artifact) {
        try {
          await github.rest.actions.cancelWorkflowRun({
            ...repo,
            run_id: other.runId,
          })
        } catch (error) {
          core.warning(
            `Could not stop redundant run ${other.runId}: ${error.message}`,
          )
        }
      }
      return installer
    }
    missed = arm.runnerAssigned ? 0 : missed + 1
    if (!intel && (arm.completed || missed >= 3)) {
      intel = await dispatchRelease(
        github,
        repo,
        ref,
        tag,
        'arm-intel',
        preview,
      )
      core.info(
        `Started Intel cross-build run ${intel} (ARM checks without runner: ${missed})`,
      )
    }
    if (arm.completed && fallback?.completed) {
      throw new Error(`Both Apple Silicon builds failed: ${native}, ${intel}`)
    }
  }
  throw new Error(
    `Apple Silicon build timed out. ARM run: ${native}, Intel run: ${intel ?? 'not started'}`,
  )
}
