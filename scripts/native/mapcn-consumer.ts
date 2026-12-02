import { strict as assert } from 'node:assert'
import { createHash } from 'node:crypto'
import { cp, mkdir, mkdtemp, readFile, readdir, rename, writeFile } from 'node:fs/promises'
import { join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Schema } from 'effect'
import {
  mapcnEntries,
  mapcnNamespace,
  mapcnRegistryPath,
  mapcnUpstream,
  mapcnVersion,
} from '../../effect-ui/mapcn/catalog'
import { moduleReferences } from '../source-graph'
import { serveMapcn } from './mapcn-host'
import { buildMapcnRegistry } from './mapcn-registry'
import {
  adapterFile,
  adapterSha256,
  buildEffectUiRegistry,
  effectIntegrity,
  effectVersion,
  registryPath,
} from './registry'
import { verifyStockEffect } from './stock-effect'

const project = resolve(fileURLToPath(new URL('../..', import.meta.url)))
const mapcn = join(project, 'effect-ui/mapcn')
const home = join(project, '.verification')
await mkdir(home, { recursive: true })
const evidence = await mkdtemp(join(home, 'mapcn-'))
const consumer = join(evidence, 'consumer')
await mkdir(consumer)
await mkdir(join(consumer, 'src'))
const requested = process.argv[2]
const remote = requested !== undefined && /^https?:\/\//u.test(requested) ? requested : undefined
const registryOutput = join(evidence, 'registry')
const local = remote === undefined ? serveMapcn(registryOutput) : undefined
const origin = remote ?? local?.url.origin
if (origin === undefined) throw new Error('Registry URL required')
const registry = new URL(mapcnRegistryPath + '/', origin).href
const sha = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex')
const Fixture = Schema.Record(Schema.String, Schema.Unknown)
const Item = Schema.Struct({
  name: Schema.String,
  registryDependencies: Schema.Array(Schema.String),
  files: Schema.Array(Schema.Struct({ target: Schema.String, content: Schema.String })),
  meta: Schema.Struct({
    version: Schema.String,
    upstream: Schema.String,
    effect: Schema.String,
    effectIntegrity: Schema.String,
  }),
})
const RegistryIndex = Schema.Struct({
  name: Schema.String,
  items: Schema.Array(Schema.Struct({ name: Schema.String })),
})
const get = async (url: string) => {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) })
  assert.equal(response.status, 200, url)
  return new Uint8Array(await response.arrayBuffer())
}
const text = (bytes: Uint8Array) => new TextDecoder().decode(bytes)
const writeJson = (file: string, value: unknown) =>
  writeFile(file, JSON.stringify(value, null, 2) + '\n')
const run = async (cwd: string, ...command: [string, ...string[]]) => {
  const process = Bun.spawn(command, { cwd, stdout: 'inherit', stderr: 'inherit' })
  assert.equal(await process.exited, 0, command.join(' '))
}

try {
  if (local !== undefined) {
    const dist = resolve(requested ?? join(project, 'effect-ui/showcase/dist'))
    if (await Bun.file(join(dist, registryPath, 'fluid.json')).exists()) {
      await cp(join(dist, registryPath), join(registryOutput, registryPath), { recursive: true })
    } else {
      buildEffectUiRegistry(registryOutput)
    }
    buildMapcnRegistry(registryOutput, origin)
  }
  const index = Schema.decodeUnknownSync(RegistryIndex)(
    JSON.parse(text(await get(registry + 'registry.json'))),
  )
  assert.equal(index.name, 'mapcn-effect')
  assert.deepEqual(
    index.items.map((item) => item.name),
    mapcnEntries.map((item) => item.id),
  )
  const downloaded = await Promise.all(
    mapcnEntries.map(async ({ id }) => {
      const bytes = await get(registry + id + '.json')
      const item = Schema.decodeUnknownSync(Item)(JSON.parse(text(bytes)))
      assert.equal(item.name, id)
      assert.equal(item.meta.version, mapcnVersion)
      assert.equal(item.meta.upstream, mapcnUpstream)
      assert.equal(item.meta.effect, effectVersion)
      assert.equal(item.meta.effectIntegrity, effectIntegrity)
      return { item, sha256: sha(bytes) }
    }),
  )
  const seed = join(project, 'tests/effect-ui-consumer')
  const readConfig = async (file: string) =>
    Schema.decodeUnknownSync(Fixture)(JSON.parse(await readFile(join(seed, file), 'utf8')))
  const packageJson = await readConfig('package.json')
  await writeJson(join(consumer, 'package.json'), {
    ...packageJson,
    name: 'mapcn-registry-consumer',
    devDependencies: {
      ...Schema.decodeUnknownSync(Fixture)(packageJson.devDependencies),
      '@types/bun': '1.4.4',
    },
    scripts: { check: 'tsrs --noEmit', build: 'vite build && bun demo/prerender.ts' },
  })
  await writeJson(join(consumer, 'components.json'), {
    ...(await readConfig('components.json')),
    registries: { [mapcnNamespace]: registry + '{name}.json' },
  })
  const tsconfig = await readConfig('tsconfig.json')
  const compilerOptions = Schema.decodeUnknownSync(Fixture)(tsconfig.compilerOptions)
  const types = Schema.decodeUnknownSync(Schema.Array(Schema.String))(compilerOptions.types)
  await writeJson(join(consumer, 'tsconfig.json'), {
    ...tsconfig,
    compilerOptions: { ...compilerOptions, types: [...types, 'bun'] },
  })
  await cp(join(mapcn, 'index.html'), join(consumer, 'index.html'))
  await cp(join(mapcn, 'catalog.ts'), join(consumer, 'catalog.ts'))
  await cp(join(mapcn, 'vite.config.ts'), join(consumer, 'vite.config.ts'))
  const adapterDirectory = join(consumer, 'sdk')
  await mkdir(adapterDirectory)
  const fluid = new URL(registryPath + '/', origin)
  const adapter = await get(new URL(adapterFile, fluid).href)
  assert.equal(sha(adapter), adapterSha256)
  await writeFile(join(adapterDirectory, adapterFile), adapter)
  await run(consumer, 'bun', 'install', '--ignore-scripts')
  const shadcn = join(project, 'node_modules/.bin/shadcn')
  await run(
    consumer,
    shadcn,
    'add',
    ...mapcnEntries.filter(({ id }) => id !== 'map').map(({ id }) => mapcnNamespace + '/' + id),
    '--yes',
  )
  await run(consumer, 'bun', 'install', '--frozen-lockfile', '--ignore-scripts')
  const sdk = await verifyStockEffect(consumer)
  const installedFiles = new Map<string, string>()
  for (const { item } of downloaded)
    for (const { target, content } of item.files) {
      const path = resolve(consumer, target)
      assert.ok(path.startsWith(consumer + sep), target)
      assert.equal(await readFile(path, 'utf8'), content, target)
      installedFiles.set(target, content)
    }
  const vendor = '../src/vendor/effect-ui/'
  const replacement = (specifier: string) =>
    specifier.startsWith('@effect-ui-visuals/fluid/')
      ? vendor + 'fluid/' + specifier.slice('@effect-ui-visuals/fluid/'.length)
      : specifier.startsWith('../src/') || specifier.startsWith('../blocks/')
        ? vendor + 'mapcn/' + specifier.slice(3)
        : specifier
  const demo = join(consumer, 'demo')
  await mkdir(demo)
  for (const name of await readdir(join(mapcn, 'demo'))) {
    const source = join(mapcn, 'demo', name)
    let body = await readFile(source, 'utf8')
    if (name.endsWith('.ts')) {
      for (const { value, start, end } of moduleReferences(source, body).toSorted(
        (a, b) => b.start - a.start,
      )) {
        body = body.slice(0, start) + replacement(value) + body.slice(end)
      }
    } else {
      body = body
        .replace('@effect-ui-visuals/fluid/styles.css', vendor + 'fluid/styles.css')
        .replace('../src/styles.css', vendor + 'mapcn/src/styles.css')
        .replace("@source '../src';\n@source '../blocks';", `@source '${vendor}mapcn';`)
    }
    await writeFile(join(demo, name), body)
  }
  const sourceLock = relative(consumer, join(consumer, 'src/vendor/effect-ui/mapcn/src/index.ts'))
  assert.ok(installedFiles.has(sourceLock), 'block install acquired Map transitively')
  await run(consumer, 'bun', 'run', 'check')
  await run(consumer, 'bun', 'run', 'build')
  const served = join(evidence, 'site')
  await mkdir(served)
  await cp(join(consumer, 'dist'), join(served, 'mapcn'), { recursive: true })
  await rename(join(served, 'mapcn/index.html'), join(served, 'mapcn.html'))
  const server = serveMapcn(served)
  try {
    await run(project, 'node', 'scripts/native/verify-mapcn.mjs', server.url.origin, evidence)
  } finally {
    await server.stop(true)
  }
  await writeJson(join(evidence, 'receipt.json'), {
    registry,
    version: mapcnVersion,
    upstream: mapcnUpstream,
    distinctFiles: installedFiles.size,
    items: downloaded.map(({ item, sha256 }) => ({
      name: item.name,
      files: item.files.length,
      sha256,
    })),
    sdk,
    consumer,
    checkedTypes: true,
    checkedBuild: true,
    checkedBrowser: true,
  })
  console.log(join(evidence, 'receipt.json'))
} finally {
  await local?.stop(true)
}
