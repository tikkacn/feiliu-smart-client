import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import {
  copyFileSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { checkTag } from './feiliu-release-state.mjs'

const systems = {
  'windows-x86_64': {
    target: 'x86_64-pc-windows-msvc',
    suffix: 'x64-setup.exe',
  },
  'darwin-x86_64': {
    target: 'x86_64-apple-darwin',
    arch: 'x86_64',
    suffix: 'x64.dmg',
  },
  'darwin-aarch64': {
    target: 'aarch64-apple-darwin',
    arch: 'arm64',
    suffix: 'aarch64.dmg',
  },
}

export function fileDigest(data) {
  return createHash('sha256').update(data).digest('hex')
}

function names(tag, platform) {
  const prefix = `Clash.Verge_${checkTag(tag).slice(1)}_`
  const installer = prefix + systems[platform].suffix
  return systems[platform].arch
    ? [installer, installer.replace(/\.dmg$/, '.app.tar.gz')]
    : [installer]
}

function singleFile(directory, suffix) {
  const matches = readdirSync(directory).filter((name) => name.endsWith(suffix))
  if (matches.length !== 1) {
    throw new Error(
      `Expected one ${suffix} in ${directory}, found ${matches.length}`,
    )
  }
  return join(directory, matches[0])
}

function command(binary, args) {
  execFileSync(binary, args, { stdio: 'inherit' })
}

export function stageInstallers(
  platform,
  tag,
  commit,
  directory = 'verified-installers',
) {
  const bundle = join('target', systems[platform].target, 'release', 'bundle')
  const [name, archive] = names(tag, platform)
  mkdirSync(directory, { recursive: true })
  if (!archive) {
    copyFileSync(
      singleFile(join(bundle, 'nsis'), '-setup.exe'),
      join(directory, name),
    )
  } else {
    const app = singleFile(join(bundle, 'macos'), '.app')
    const image = singleFile(join(bundle, 'dmg'), '.dmg')
    const arch = systems[platform].arch
    const entry = execFileSync(
      '/usr/bin/plutil',
      [
        '-extract',
        'CFBundleExecutable',
        'raw',
        '-o',
        '-',
        join(app, 'Contents', 'Info.plist'),
      ],
      { encoding: 'utf8' },
    ).trim()
    command('/usr/bin/lipo', [
      join(app, 'Contents', 'MacOS', entry),
      '-verify_arch',
      arch,
    ])
    for (const file of readdirSync(app, {
      recursive: true,
      withFileTypes: true,
    })) {
      if (!file.isFile()) continue
      const path = join(file.parentPath, file.name)
      const kind = execFileSync('/usr/bin/file', ['-b', path], {
        encoding: 'utf8',
      })
      if (kind.startsWith('Mach-O'))
        command('/usr/bin/lipo', [path, '-verify_arch', arch])
    }
    command('codesign', ['--verify', '--deep', '--strict', app])
    command('hdiutil', ['verify', image])
    copyFileSync(image, join(directory, name))
    command('tar', [
      '-czf',
      join(directory, archive),
      '-C',
      dirname(app),
      basename(app),
    ])
  }
  const files = names(tag, platform).map((filename) => {
    const bytes = readFileSync(join(directory, filename))
    if (!bytes.length) throw new Error(`Empty installer file: ${filename}`)
    return { name: filename, size: bytes.length, sha256: fileDigest(bytes) }
  })
  const manifest = { tag, commit, platform, files }
  writeFileSync(
    join(directory, 'checksums.json'),
    JSON.stringify(manifest, null, 2),
  )
}

export function verifyInstallers(tag, commit, directories) {
  return Object.keys(systems).flatMap((platform) => {
    const directory = directories[platform]
    const manifest = JSON.parse(
      readFileSync(join(directory, 'checksums.json'), 'utf8'),
    )
    const expected = names(tag, platform)
    if (
      manifest.tag !== tag ||
      manifest.commit !== commit ||
      manifest.platform !== platform ||
      manifest.files.length !== expected.length
    ) {
      throw new Error(`Invalid installer metadata for ${platform}`)
    }
    return expected.map((name) => {
      const path = join(directory, name)
      const data = readFileSync(path)
      const file = manifest.files.find((entry) => entry.name === name)
      if (
        !data.length ||
        data.length !== file?.size ||
        fileDigest(data) !== file.sha256
      ) {
        throw new Error(`Installer failed digest validation: ${name}`)
      }
      return { ...file, path, platform }
    })
  })
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const [platform, tag, commit] = process.argv.slice(2)
  stageInstallers(platform, tag, commit)
}
