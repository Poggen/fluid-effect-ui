import { resolve } from 'node:path'

const command = [
  resolve('node_modules/.bin/oxlint'),
  '--deny-warnings',
  '--threads=1',
  'effect-ui/chart-core',
  'effect-ui/fluid',
  'effect-ui/charts',
  'effect-ui/ramka/src',
  'effect-ui/showcase/src',
  'scripts',
  'oxlint.config.ts',
]
const child = Bun.spawn(command, { stdin: 'inherit', stdout: 'inherit', stderr: 'inherit' })
process.exitCode = await child.exited
