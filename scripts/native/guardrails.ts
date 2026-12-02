import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { Schema } from 'effect'
import { moduleReferences } from '../source-graph'

const legacy = /^(?:foldkit(?:\/|$)|@foldkit(?:-visuals)?\/)/u
const privateUiSdk = /^@ui-sdk\/core\/(?:renderer|internal)(?:\/|$)/u
const dependencies = Schema.optionalKey(Schema.Record(Schema.String, Schema.String))
const manifest = Schema.Struct({
  dependencies,
  devDependencies: dependencies,
  peerDependencies: dependencies,
})
const files = await Array.fromAsync(new Bun.Glob('effect-ui/**/*.{ts,js,mjs,css,json}').scan('.'))
let checked = 0
for (const file of [...files, 'package.json']) {
  if (
    file.split('/').some((part) => ['node_modules', 'dist', '.verification', '.e2e'].includes(part))
  )
    continue
  const text = await readFile(file, 'utf8')
  if (file.endsWith('package.json')) {
    const pins = Schema.decodeUnknownSync(manifest)(JSON.parse(text))
    for (const packages of [pins.dependencies, pins.devDependencies, pins.peerDependencies])
      for (const name of Object.keys(packages ?? {}))
        assert.equal(legacy.test(name), false, `${file}: ${name}`)
  } else {
    const sourceFile = /\.[cm]?js$/u.test(file) ? file + '.ts' : file
    for (const { value } of moduleReferences(sourceFile, text)) {
      assert.equal(legacy.test(value), false, `${file}: ${value}`)
      assert.equal(privateUiSdk.test(value), false, `${file}: private UI SDK import ${value}`)
    }
  }
  checked++
}
assert.equal(
  /"(?:foldkit|@foldkit(?:-visuals)?\/)[^"\n]*"/u.test(await readFile('bun.lock', 'utf8')),
  false,
  'legacy package in root lock',
)
console.log(
  `Native source and package boundaries: ${checked} files; no legacy framework imports or dependencies`,
)

for (const script of ['ui-purity-verify.ts', 'ui-purity-check.ts', 'style-verify.ts']) {
  const child = Bun.spawn(['bun', '--no-env-file', new URL(script, import.meta.url).pathname], {
    stdin: 'ignore',
    stdout: 'inherit',
    stderr: 'inherit',
  })
  assert.equal(await child.exited, 0, script)
}
