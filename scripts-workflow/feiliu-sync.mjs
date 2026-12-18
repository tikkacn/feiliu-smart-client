import { execFileSync } from 'node:child_process'
import { appendFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { isDeepStrictEqual } from 'node:util'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' })
const appId = 'io.github.tikkacn.feiliu-smart-client'
const metadata = new Set([
  'package.json',
  'src-tauri/tauri.conf.json',
  ...['arm64', 'x64', 'x86'].map(
    (arch) => 'src-tauri/webview2.' + arch + '.json',
  ),
])

// Only replay known Feiliu settings. A new fork-side change must survive for review.
export function applyForkSettings(path, base, fork, incoming) {
  if (!metadata.has(path)) return
  function customize(source) {
    const next = structuredClone(source)
    if (path === 'package.json') {
      next.repository = fork.repository
      next.homepage = fork.homepage
      next.scripts['custom:verify'] = fork.scripts['custom:verify']
      next.scripts['workflow:check'] = fork.scripts['workflow:check']
      delete next.dependencies['@tauri-apps/plugin-updater']
      delete next.devDependencies.axios
      next.dependencies['compare-versions'] ??=
        fork.dependencies['compare-versions']
    } else {
      next.identifier = appId
      if (path === 'src-tauri/tauri.conf.json')
        next.bundle.createUpdaterArtifacts = false
      if (next.plugins) {
        delete next.plugins.updater
        if (Object.keys(next.plugins).length === 0) delete next.plugins
      }
    }
    return next
  }
  const expected = customize(base)
  // Older WebView2 configs retained a disabled placeholder. Do not carry it into a release.
  if (
    path.startsWith('src-tauri/webview2.') &&
    fork.plugins?.updater?.active === false &&
    fork.plugins.updater.pubkey === 'REPLACE_WITH_FEILIU_UPDATER_PUBLIC_KEY'
  ) {
    expected.plugins = { ...expected.plugins, updater: fork.plugins.updater }
  }
  if (isDeepStrictEqual(expected, fork)) return customize(incoming)
}

function repair() {
  const conflicts = git('diff', '--name-only', '--diff-filter=U', '-z')
    .split('\0')
    .filter(Boolean)
  const formatted = []
  for (const path of conflicts) {
    if (
      path === 'src-tauri/src/core/updater.rs' &&
      !git('ls-files', '-u', '--', path).includes(' 2\t')
    ) {
      git('rm', '-f', '--', path)
      continue
    }
    if (
      path === 'src/services/update.ts' &&
      git('ls-files', '-u', '--', path).includes(' 3\t') &&
      git('show', 'HEAD:' + path).includes(
        'https://soft.uutec.net/feiliu-smart/latest.json',
      )
    ) {
      git('restore', '--source=HEAD', '--staged', '--worktree', '--', path)
      continue
    }
    if (
      path === 'src/services/bindings.ts' &&
      git('ls-files', '-u', '--', path).match(/^100644 /gm)?.length === 3
    ) {
      // Rebuilt from the merged Rust types before the candidate is committed.
      git(
        'restore',
        '--source=MERGE_HEAD',
        '--staged',
        '--worktree',
        '--',
        path,
      )
      continue
    }
    if (!metadata.has(path)) continue
    const stages = git('ls-files', '-u', '--', path).trimEnd().split('\n')
    if (
      stages.length !== 3 ||
      stages.some((line) => !/^100(644|755) /.test(line))
    )
      continue
    const [base, fork, incoming] = [1, 2, 3].map((stage) =>
      JSON.parse(git('show', ':' + stage + ':' + path)),
    )
    const result = applyForkSettings(path, base, fork, incoming)
    if (!result) continue
    writeFileSync(path, JSON.stringify(result, null, 2) + '\n')
    git('add', '--', path)
    formatted.push(path)
  }

  const locks = ['Cargo.lock', 'pnpm-lock.yaml'].filter(
    (path) =>
      conflicts.includes(path) &&
      git('ls-files', '-u', '--', path).match(/^100644 /gm)?.length === 3,
  )
  for (const path of locks)
    git('restore', '--source=MERGE_HEAD', '--staged', '--worktree', '--', path)
  appendFileSync(
    process.env.GITHUB_OUTPUT,
    'format_files=' + formatted.join(' ') + '\nlocks=' + locks.join(' ') + '\n',
  )
}

// The only additions to upstream locks are existing test and version-comparison
// dependencies. A resolver fetching any new package needs human review.
export function checkLockDiff(path, patch) {
  const allowed =
    path === 'Cargo.lock'
      ? [' "regex",']
      : [
          '      compare-versions:',
          '        specifier: ^6.1.1',
          '        version: 6.1.1',
        ]
  for (const line of patch.split('\n')) {
    if (
      line.startsWith('+') &&
      !line.startsWith('+++ b/' + path) &&
      !allowed.includes(line.slice(1))
    ) {
      throw new Error(
        'Unexpected dependency change while regenerating ' + path + ': ' + line,
      )
    }
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (process.argv[2] === 'verify-locks') {
    for (const path of process.argv.slice(3)) {
      if (!['Cargo.lock', 'pnpm-lock.yaml'].includes(path))
        throw new Error('Unexpected lockfile')
      checkLockDiff(
        path,
        git('diff', '--no-ext-diff', '--unified=0', 'MERGE_HEAD', '--', path),
      )
      git('add', '--', path)
    }
  } else repair()
}
