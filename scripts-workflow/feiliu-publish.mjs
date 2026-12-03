import { readFileSync } from 'node:fs'
import { fileDigest, verifyInstallers } from './feiliu-installers.mjs'
import {
  checkTag,
  closeReport,
  findRelease,
  getTaggedCommit,
} from './feiliu-release-state.mjs'

const notes = [
  '飞流 Smart 客户端备选版本。',
  '',
  '- Windows x64。适合有软件配置经验的用户。',
  '- macOS Intel 与 Apple Silicon。未配置 Apple 开发者证书时使用临时签名。',
  '- 客户端可在应用内手动检查飞流版本更新。',
  '',
  '教程与软件下载：https://guide.uutec.net',
].join('\n')

function matchingAsset(asset, file) {
  return (
    asset?.state === 'uploaded' &&
    asset.size === file.size &&
    asset.digest === `sha256:${file.sha256}`
  )
}

async function requireDraft(github, repo, releaseId, tag, commit) {
  const { data } = await github.rest.repos.getRelease({
    ...repo,
    release_id: releaseId,
  })
  const source = data.target_commitish
  if (
    !data.draft ||
    data.tag_name !== tag ||
    (/^[0-9a-f]{40}$/.test(source) && source !== commit)
  ) {
    throw new Error(`Draft ${tag} changed during publication`)
  }
  return data
}

async function verifyLatestVersion(github, repo, tag) {
  let latest
  try {
    const { data } = await github.rest.repos.getLatestRelease(repo)
    latest = checkTag(data.tag_name)
  } catch (error) {
    if (error.status !== 404) throw error
    return
  }
  const currentParts = tag.slice(1).split('.').map(Number)
  const latestParts = latest.slice(1).split('.').map(Number)
  const firstDifference = currentParts.findIndex(
    (part, index) => part !== latestParts[index],
  )
  if (
    firstDifference >= 0 &&
    currentParts[firstDifference] < latestParts[firstDifference]
  ) {
    throw new Error(
      `Publishing ${tag} would move latest backward from ${latest}`,
    )
  }
}

export async function publishInstallers({
  github,
  context,
  core,
  tag,
  commit,
  directories,
  preview,
}) {
  checkTag(tag)
  const { repo } = context
  if (!preview) {
    const existing = await findRelease(github, repo, tag)
    if (existing && !existing.draft) {
      core.info(`${tag} is already published.`)
      return
    }
  }
  const files = verifyInstallers(tag, commit, directories)
  const payload = {
    version: tag.slice(1),
    commit,
    platforms: Object.fromEntries(
      files
        .filter((file) => !file.name.endsWith('.app.tar.gz'))
        .map(({ name, size, sha256, platform }) => [
          platform,
          { name, size, sha256 },
        ]),
    ),
  }
  core.info(`Verified all installers for ${tag} at ${commit}.`)
  if (preview) return

  await verifyLatestVersion(github, repo, tag)
  if ((await getTaggedCommit(github, repo, tag)) !== commit)
    throw new Error(`Tag ${tag} changed during the build`)
  const release = await findRelease(github, repo, tag)
  if (release && !release.draft) return
  const draft =
    release ??
    (
      await github.rest.repos.createRelease({
        ...repo,
        tag_name: tag,
        target_commitish: commit,
        name: `飞流 Smart 客户端 ${tag}`,
        body: notes,
        draft: true,
        prerelease: false,
      })
    ).data
  const release_id = draft.id
  const metadata = Buffer.from(JSON.stringify(payload, null, 2))
  files.push({
    name: 'feiliu-release.json',
    size: metadata.length,
    sha256: fileDigest(metadata),
  })
  for (const file of files) {
    const current = await requireDraft(github, repo, release_id, tag, commit)
    const existing = current.assets.find((asset) => asset.name === file.name)
    if (matchingAsset(existing, file)) continue
    const data = file.path ? readFileSync(file.path) : metadata
    if (fileDigest(data) !== file.sha256)
      throw new Error(`File changed before upload: ${file.name}`)
    if (existing) {
      await github.rest.repos.deleteReleaseAsset({
        ...repo,
        asset_id: existing.id,
      })
    }
    const { data: uploaded } = await github.rest.repos.uploadReleaseAsset({
      ...repo,
      release_id,
      name: file.name,
      data,
      headers: {
        'content-type': 'application/octet-stream',
        'content-length': data.length,
      },
    })
    if (!matchingAsset(uploaded, file))
      throw new Error(`Invalid upload: ${file.name}`)
  }
  const ready = await requireDraft(github, repo, release_id, tag, commit)
  for (const file of files) {
    if (
      !matchingAsset(
        ready.assets.find((asset) => asset.name === file.name),
        file,
      )
    ) {
      throw new Error(`Draft is missing verified file ${file.name}`)
    }
  }
  if ((await getTaggedCommit(github, repo, tag)) !== commit) {
    throw new Error(`Tag ${tag} changed during publication`)
  }
  const { data: published } = await github.rest.repos.updateRelease({
    ...repo,
    release_id,
    draft: false,
    prerelease: false,
    make_latest: 'true',
  })
  if (published.draft) throw new Error(`GitHub did not publish ${tag}`)
  try {
    await closeReport(github, repo, tag)
  } catch (error) {
    core.warning(
      `Published ${tag}, but could not close its issue: ${error.message}`,
    )
  }
}
