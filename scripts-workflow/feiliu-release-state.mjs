const workflow = 'release.yml'
const stableTag = /^v\d+\.\d+\.\d+$/
const activeLimitMs = 3 * 60 * 60 * 1000

export function checkTag(tag) {
  if (!stableTag.test(tag)) throw new Error(`Invalid Feiliu stable tag: ${tag}`)
  return tag
}

export function releaseRunName(tag, mode, preview = false) {
  return `Feiliu ${tag} ${mode}${preview ? ' preview' : ''}`
}

export async function findRelease(github, repo, tag) {
  for await (const { data } of github.paginate.iterator(
    github.rest.repos.listReleases,
    { ...repo, per_page: 100 },
  )) {
    const matches = data.filter((release) => release.tag_name === tag)
    if (matches.length > 1) throw new Error(`Multiple releases for ${tag}`)
    if (matches.length === 1) return matches[0]
  }
  return null
}

export async function getTaggedCommit(github, repo, tag) {
  const ref = `tags/${checkTag(tag)}`
  let target
  try {
    const { data } = await github.rest.git.getRef({ ...repo, ref })
    target = data.object
  } catch (error) {
    if (error.status !== 404) throw error
    return null
  }
  if (target.type === 'commit') return target.sha
  if (target.type !== 'tag')
    throw new Error(`Invalid release target for ${tag}`)
  const { data } = await github.rest.repos.getCommit({ ...repo, ref })
  return data.sha
}

export async function dispatchRelease(
  github,
  repo,
  ref,
  tag,
  mode,
  preview = false,
) {
  const { data } = await github.rest.actions.createWorkflowDispatch({
    ...repo,
    workflow_id: workflow,
    ref,
    inputs: { tag, mode, preview: String(preview) },
    headers: { 'X-GitHub-Api-Version': '2026-03-10' },
  })
  if (!data?.workflow_run_id)
    throw new Error(`Missing run ID for ${tag} ${mode}`)
  return data.workflow_run_id
}

async function releaseAttempts(github, repo, branch, tag) {
  const attempts = []
  for await (const { data } of github.paginate.iterator(
    github.rest.actions.listWorkflowRuns,
    {
      ...repo,
      workflow_id: workflow,
      branch,
      event: 'workflow_dispatch',
      per_page: 100,
    },
  )) {
    attempts.push(
      ...data.filter(
        (run) => run.display_title === releaseRunName(tag, 'release'),
      ),
    )
  }
  return attempts
}

export async function reconcileRelease({
  github,
  context,
  core,
  tag,
  commit,
  checkSource,
}) {
  checkTag(tag)
  const { repo } = context
  const branch = context.payload.repository.default_branch
  const release = await findRelease(github, repo, tag)
  if (release && !release.draft) {
    if (release.prerelease)
      throw new Error(`${tag} is published as a prerelease`)
    core.info(`${tag} is already published.`)
    return
  }

  const attempts = await releaseAttempts(github, repo, branch, tag)
  const active = attempts.find((run) => run.status !== 'completed')
  if (active) {
    if (Date.now() - Date.parse(active.created_at) >= activeLimitMs) {
      throw new Error(
        `Release is still waiting after three hours: ${active.html_url}`,
      )
    }
    core.info(`Release already running: ${active.html_url}`)
    return
  }
  const attemptCount = attempts.reduce(
    (count, run) => count + (run.run_attempt ?? 1),
    0,
  )
  if (attemptCount >= 3) {
    throw new Error(`Release needs intervention after ${attemptCount} attempts`)
  }
  const pinned = await getTaggedCommit(github, repo, tag)
  const source = pinned ?? release?.target_commitish ?? commit
  if (!/^[0-9a-f]{40}$/.test(source))
    throw new Error(`Invalid pinned source for ${tag}`)
  if (
    /^[0-9a-f]{40}$/.test(release?.target_commitish) &&
    release.target_commitish !== source
  ) {
    throw new Error(`${tag} draft points to a different source commit`)
  }
  checkSource(source)
  if (!pinned) {
    await github.rest.git.createRef({
      ...repo,
      ref: `refs/tags/${tag}`,
      sha: source,
    })
  }
  const previous = attempts[0]
  if (previous?.head_sha === commit && previous.conclusion === 'failure') {
    try {
      await github.request(
        'POST /repos/{owner}/{repo}/actions/runs/{run_id}/rerun-failed-jobs',
        { ...repo, run_id: previous.id },
      )
      core.info(`Retried failed jobs for ${tag} in run ${previous.id}`)
      return
    } catch (error) {
      if (error.status !== 409 && error.status !== 422) throw error
    }
  }
  const runId = await dispatchRelease(github, repo, branch, tag, 'release')
  core.info(`Started ${tag} release attempt ${attemptCount + 1}: ${runId}`)
}

export async function reportBlocked({ github, context, tag, detail }) {
  const title = tag ? `飞流 ${tag} 自动更新受阻` : '飞流上游自动更新检查失败'
  const body = [
    detail,
    '',
    `运行记录 ${context.serverUrl}/${context.repo.owner}/${context.repo.repo}/actions/runs/${context.runId}`,
  ].join('\n')
  for await (const { data } of github.paginate.iterator(
    github.rest.issues.listForRepo,
    { ...context.repo, state: 'open', per_page: 100 },
  )) {
    const previous = data.find(
      (entry) => !entry.pull_request && entry.title === title,
    )
    if (previous) {
      if (previous.body !== body) {
        await github.rest.issues.update({
          ...context.repo,
          issue_number: previous.number,
          body,
        })
      }
      return
    }
  }
  await github.rest.issues.create({ ...context.repo, title, body })
}

export async function closeReport(github, repo, tag) {
  const title = `飞流 ${tag} 自动更新受阻`
  for await (const { data } of github.paginate.iterator(
    github.rest.issues.listForRepo,
    { ...repo, state: 'open', per_page: 100 },
  )) {
    const issue = data.find(
      (entry) => !entry.pull_request && entry.title === title,
    )
    if (issue) {
      await github.rest.issues.update({
        ...repo,
        issue_number: issue.number,
        state: 'closed',
      })
      return
    }
  }
}

export async function checkDistribution(
  release,
  get = fetch,
  now = Date.now(),
) {
  if (now - Date.parse(release.published_at) < 90 * 60 * 1000) return false
  const version = checkTag(release.tag_name).slice(1)
  const response = await get(
    'https://soft.uutec.net/feiliu-smart/latest.json',
    {
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000),
    },
  )
  if (!response.ok) {
    throw new Error(`Distribution manifest returned HTTP ${response.status}`)
  }
  const manifest = await response.json()
  if (manifest.version !== version) {
    throw new Error(
      `Public download manifest is still on ${manifest.version}; expected ${version}`,
    )
  }
  const files = {
    'windows-x86_64': 'x64-setup.exe',
    'darwin-x86_64': 'x64.dmg',
    'darwin-aarch64': 'aarch64.dmg',
  }
  for (const [platform, suffix] of Object.entries(files)) {
    const name = `Clash.Verge_${version}_${suffix}`
    const asset = release.assets.find((entry) => entry.name === name)
    const delivered = manifest.platforms?.[platform]
    if (
      !asset ||
      !delivered ||
      asset.digest !== `sha256:${delivered.sha256}` ||
      asset.size !== delivered.size ||
      new URL(delivered.url).origin !== 'https://soft.uutec.net'
    ) {
      throw new Error(`Public installer differs from GitHub for ${platform}`)
    }
  }
  return true
}
