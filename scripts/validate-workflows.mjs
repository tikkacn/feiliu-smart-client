import { readdir, readFile } from 'node:fs/promises'
import { join } from 'node:path'
import * as yaml from 'js-yaml'

const directory = '.github/workflows'
const supported = [
  'dev.yml',
  'frontend-check.yml',
  'release.yml',
  'upstream-sync.yml',
]
const files = (await readdir(directory))
  .filter((fileName) => fileName.endsWith('.yml') || fileName.endsWith('.yaml'))
  .sort()

if (files.join(',') !== supported.join(',')) {
  throw new Error(
    `Expected only the four Feiliu workflows. Found: ${files.join(', ')}`,
  )
}

for (const fileName of files) {
  yaml.load(await readFile(join(directory, fileName), 'utf8'))
}

console.log(`[workflow-check] parsed ${files.length} workflow files`)
