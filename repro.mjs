// One View that the native target flattens, built with and without --dry-run.
// Exit 1 while the written build counts it twice, 0 once both count it once, 2 on any other failure.
import { spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'

process.on('uncaughtException', (error) => {
  console.error(error)
  process.exit(2)
})

const require = createRequire(import.meta.url)
const cli = require.resolve('@tamagui/cli/package.json').replace(/package\.json$/, '')
const version = require('@tamagui/cli/package.json').version
console.log(`@tamagui/cli ${version}, node ${process.version}, ${process.platform} ${process.arch}`)

const build = (extra) => {
  const args = [`${cli}dist/index.cjs`, 'build', '--target', 'native', '--expect-optimizations', '2', ...extra, 'src']
  const run = spawnSync(process.execPath, args, { encoding: 'utf8', timeout: 120_000, windowsHide: true })
  if (run.error) throw run.error
  const output = `${run.stdout}${run.stderr}`
  const line = output.split('\n').find((text) => /optimization target|Expected at least/.test(text))
  if (line === undefined) throw new Error(`no optimization verdict in:\n${output}`)
  const total = Number(/(\d+) >= 2|only got (\d+)/.exec(line).slice(1).find(Boolean))
  console.log(`tamagui build --target native --expect-optimizations 2 ${extra.join(' ')} src → ${line.trim()} (exit ${run.status})`)
  return total
}

const dryRun = build(['--dry-run'])
const written = build(['--output', 'out'])
console.log(`summary: one flattened View counts ${dryRun} with --dry-run and ${written} with --output`)
process.exit(written === dryRun ? 0 : 1)
