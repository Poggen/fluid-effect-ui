import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { cp, mkdir, mkdtemp, readFile, writeFile } from 'node:fs/promises'
import { createRequire } from 'node:module'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  adapterCoreIntegrity,
  adapterFile,
  adapterSha256,
  buildEffectUiRegistry,
  kitIntegrity,
  kitPatch,
  kitPatchSha256,
  kitSnapshot,
  registryPath,
} from './registry'

const project = fileURLToPath(new URL('../..', import.meta.url))
const consumerPatch = join('patches', basename(kitPatch))
const verification = join(project, '.verification')
await mkdir(verification, { recursive: true })
const output = await mkdtemp(join(verification, 'effect-ui-consumer-'))
const registry = join(output, 'registry')
const consumer = join(output, 'consumer')
console.log('Effect UI local consumer evidence: ' + output)

const run = async (cwd: string, ...command: string[]) => {
  const process = Bun.spawn(command, { cwd, stdin: 'ignore', stdout: 'inherit', stderr: 'inherit' })
  assert.equal(await process.exited, 0, command.join(' '))
}

const items = buildEffectUiRegistry(registry)
const server = Bun.serve({
  hostname: '127.0.0.1',
  port: 0,
  async fetch(request) {
    const path = new URL(request.url).pathname
    if (
      !/^\/r\/effect-ui\/[a-z0-9.]+(?:-[a-z0-9.]+)+\/[a-z]+\.json$/u.test(path) ||
      !path.startsWith(registryPath + '/')
    )
      return new Response('Not found', { status: 404 })
    const file = Bun.file(join(registry, path))
    return (await file.exists())
      ? new Response(file, { headers: { 'content-type': 'application/json' } })
      : new Response('Not found', { status: 404 })
  },
})

try {
  await cp(join(project, 'tests/effect-ui-consumer'), consumer, { recursive: true })
  await mkdir(join(consumer, 'patches'))
  await cp(join(project, kitPatch), join(consumer, consumerPatch))
  const consumerSdk = join(consumer, 'sdk')
  await mkdir(consumerSdk)
  await cp(join(registry, registryPath, adapterFile), join(consumerSdk, adapterFile))
  await run(consumer, 'bun', 'install', '--ignore-scripts')
  await run(
    consumer,
    join(project, 'node_modules/.bin/shadcn'),
    'add',
    ...items.map(({ name }) => new URL(registryPath + '/' + name + '.json', server.url).href),
    '--yes',
  )
  await run(consumer, 'bun', 'install', '--frozen-lockfile', '--ignore-scripts')
  await run(consumer, 'bun', 'run', 'check')
  await run(consumer, 'bun', 'run', 'build')
  const pins = await readFile(join(consumer, 'package.json'), 'utf8')
  assert.equal(/["'](?:foldkit|@foldkit\/)/u.test(pins), false)
  const lock = await readFile(join(consumer, 'bun.lock'), 'utf8')
  assert.ok(lock.includes(adapterCoreIntegrity), 'installed UI SDK core integrity')
  const adapterBytes = await readFile(join(consumerSdk, adapterFile))
  assert.equal(createHash('sha256').update(adapterBytes).digest('hex'), adapterSha256)
  const adapterDist = (workspace: string) =>
    dirname(createRequire(join(workspace, 'package.json')).resolve('@ui-sdk/effect/tabs'))
  for (const file of ['tabs.js', 'create-parts.js']) {
    assert.deepEqual(
      await readFile(join(adapterDist(consumer), file)),
      await readFile(join(adapterDist(join(project, 'effect-ui/fluid')), file)),
      'consumer UI SDK adapter differs from the workspace at ' + file,
    )
  }
  assert.ok(
    lock.includes(kitSnapshot) && lock.includes(kitIntegrity) && lock.includes(consumerPatch),
    'installed UI Kit pin, integrity, and patch',
  )
  for (const file of ['dist/Dialog.js', 'dist/internal/combobox.js']) {
    const path = join('node_modules/@effect/ui-kit', file)
    assert.deepEqual(
      await readFile(join(consumer, path)),
      await readFile(join(project, path)),
      'consumer UI Kit differs from the workspace at ' + file,
    )
  }
  const patchSha256 = createHash('sha256')
    .update(await readFile(join(consumer, consumerPatch)))
    .digest('hex')
  assert.equal(patchSha256, kitPatchSha256, 'installed UI Kit patch bytes')
  const sdk = { url: kitSnapshot, integrity: kitIntegrity, patchSha256 }
  const adapter = { file: adapterFile, sha256: adapterSha256, coreIntegrity: adapterCoreIntegrity }
  const receipt = { output, consumer, items, registry: resolve(registry), sdk, adapter }
  await writeFile(join(output, 'receipt.json'), JSON.stringify(receipt, null, 2) + '\n')
  await run(project, 'node', 'scripts/native/verify-consumer.mjs', join(output, 'receipt.json'))
  console.log(JSON.stringify(receipt))
} finally {
  await server.stop()
}
