import path from 'node:path'
import { mkdirSync, writeFileSync } from 'node:fs'
import { nativeSource } from './ui-purity'

const output = path.resolve('.verification/native-ui-purity')
mkdirSync(output, { recursive: true })
const config = path.join(output, 'oxlint.json')
writeFileSync(
  config,
  JSON.stringify({
    categories: { correctness: 'off' },
    jsPlugins: [
      { name: 'native-ui', specifier: path.resolve('scripts/native/oxlint-plugin-native-ui.ts') },
    ],
    rules: { 'native-ui/ownership': 'error' },
  }),
)
const files = (await Array.fromAsync(new Bun.Glob('effect-ui/**/*.ts').scan('.')))
  .map((file) => path.resolve(file))
  .filter((file) => nativeSource(file) && !file.endsWith('.d.ts'))
if (!files.length) throw new Error('No native production source selected')
const began = performance.now()
const child = Bun.spawn(
  [
    path.resolve('node_modules/.bin/oxlint'),
    '--config',
    config,
    '--threads=1',
    '--deny-warnings',
    ...files,
  ],
  { stdin: 'ignore', stdout: 'inherit', stderr: 'inherit' },
)
process.exitCode = await child.exited
console.log(
  `Native lexical purity lint (${files.length} production files): ${Math.round(performance.now() - began)} ms.`,
)
