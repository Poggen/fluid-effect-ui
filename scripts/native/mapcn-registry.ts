import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Schema } from 'effect'
import {
  mapcnEntries,
  mapcnNamespace,
  mapcnRegistryPath,
  mapcnUpstream,
  mapcnVersion,
} from '../../effect-ui/mapcn/catalog'
import { moduleReferences, resolveSource } from '../source-graph'
import {
  adapterFile,
  adapterCoreIntegrity,
  adapterSha256,
  effectVersion,
  installDirectory,
  kitIntegrity,
  kitPatch,
  kitPatchSha256,
  kitSnapshot,
  uiSnapshot,
} from './registry'

const project = fileURLToPath(new URL('../..', import.meta.url))
const source = join(project, 'effect-ui/mapcn')
const targetRoot = join(installDirectory, 'mapcn')
const title = 'Mapcn for Effect UI'
const fluidRegistry = 'https://fluid-effect-ui.vercel.app/r/effect-ui/0.1.0-effect-ui-preview.52/'
const external = new Set([
  'effect',
  '@effect/ui',
  '@effect/ui-kit',
  '@ui-sdk/core',
  '@ui-sdk/effect',
])
const JsonManifest = Schema.Struct({
  exports: Schema.optionalKey(Schema.Record(Schema.String, Schema.String)),
  dependencies: Schema.optionalKey(Schema.Record(Schema.String, Schema.String)),
})
const manifestOf = (family: string) =>
  Schema.decodeUnknownSync(JsonManifest)(
    JSON.parse(readFileSync(join(project, 'effect-ui', family, 'package.json'), 'utf8')),
  )
const packageName = (value: string) =>
  value.startsWith('@') ? value.split('/').slice(0, 2).join('/') : (value.split('/')[0] ?? value)
const sdkContract = {
  effect: effectVersion,
  uiSnapshot,
  kitSnapshot,
  kitIntegrity,
  kitPatch,
  kitPatchSha256,
  adapterFile,
  adapterSha256,
  adapterCoreIntegrity,
}

const familyPath = (family: 'fluid' | 'charts', entry: string) => {
  const file = manifestOf(family).exports?.[entry]
  if (file === undefined) throw new Error('Unpublished ' + family + ' entry: ' + entry)
  return join(installDirectory, family, file.endsWith('.ts') ? file.slice(0, -3) + '.js' : file)
}

const packageFiles = (roots: ReadonlyArray<string>, core: ReadonlySet<string>) => {
  const files = new Map<string, string>()
  const registryDependencies = new Set<string>()
  const dependencies = new Set<string>()
  const pins = manifestOf('mapcn').dependencies ?? {}
  const pending = roots.map((path) => resolve(source, path))
  for (const file of pending) {
    if (files.has(file)) continue
    if (!file.startsWith(source + sep))
      throw new Error('Mapcn source escapes its workspace: ' + file)
    let content = readFileSync(file, 'utf8')
    const installedTarget = join(targetRoot, relative(source, file))
    for (const ref of moduleReferences(file, content).toSorted((a, b) => b.start - a.start)) {
      if (ref.value.startsWith('.')) {
        const local = resolveSource(dirname(file), ref.value)
        if (core.has(local)) registryDependencies.add(mapcnNamespace + '/map')
        else pending.push(local)
        continue
      }
      if (
        ref.value.startsWith('@effect-ui-visuals/fluid/') ||
        ref.value.startsWith('@effect-ui-visuals/charts/')
      ) {
        const family = ref.value.startsWith('@effect-ui-visuals/fluid/') ? 'fluid' : 'charts'
        const entry = './' + ref.value.slice(('@effect-ui-visuals/' + family + '/').length)
        const installed = relative(dirname(installedTarget), familyPath(family, entry))
        registryDependencies.add(fluidRegistry + family + '.json')
        if (file.endsWith('.css'))
          throw new Error('Import host Fluid or chart styles in the app entry')
        content = content.slice(0, ref.start) + installed + content.slice(ref.end)
        continue
      }
      const dep = packageName(ref.value)
      if (external.has(dep)) continue
      if (dep === 'geojson') {
        dependencies.add('@types/geojson@' + pins['@types/geojson'])
        continue
      }
      const pin = pins[dep]
      if (pin === undefined) throw new Error('Undeclared Mapcn dependency: ' + ref.value)
      dependencies.add(dep + '@' + pin)
    }
    files.set(file, content)
  }
  return {
    sourceFiles: new Set(files.keys()),
    dependencies: [...dependencies].sort(),
    registryDependencies: [...registryDependencies].sort(),
    files: [...files]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([file, content]) => ({
        path: relative(project, file),
        target: join(targetRoot, relative(source, file)),
        type: 'registry:file',
        content,
      })),
  }
}

export function buildMapcnRegistry(output: string) {
  const destination = join(output, mapcnRegistryPath)
  mkdirSync(destination, { recursive: true })
  const write = (name: string, value: unknown) => {
    const bytes = JSON.stringify(value, null, 2) + '\n'
    writeFileSync(join(destination, name + '.json'), bytes)
    return createHash('sha256').update(bytes).digest('hex')
  }
  const core = packageFiles(['src/index.ts', 'src/styles.css', 'LICENSE'], new Set())
  const items = mapcnEntries.map((entry) => {
    const { sourceFiles, ...itemFiles } =
      entry.id === 'map' ? core : packageFiles(['blocks/' + entry.id + '.ts'], core.sourceFiles)
    if (entry.id !== 'map' && !itemFiles.registryDependencies.includes(mapcnNamespace + '/map')) {
      throw new Error('Mapcn block must depend on its core item: ' + entry.id)
    }
    const item = {
      $schema: 'https://ui.shadcn.com/schema/registry-item.json',
      name: entry.id,
      type: entry.id === 'map' ? 'registry:ui' : 'registry:block',
      title: entry.title,
      description: entry.description,
      ...itemFiles,
      meta: { version: mapcnVersion, upstream: mapcnUpstream, ...sdkContract },
    }
    const sha256 = write(entry.id, item)
    return { item, sha256, sourceCount: sourceFiles.size }
  })
  write('registry', {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'mapcn-effect',
    homepage: 'https://fluid-effect-ui.vercel.app/mapcn',
    title,
    items: items.map(({ item: { files, ...item } }) => ({
      ...item,
      files: files.map(({ content: _content, ...file }) => file),
    })),
  })
  return items.map(({ item, sha256, sourceCount }) => ({
    name: item.name,
    files: sourceCount,
    sha256,
  }))
}

if (import.meta.main) {
  const output = process.argv[2] ?? process.env.SHOWCASE_OUT_DIR ?? 'effect-ui/showcase/dist'
  console.log(JSON.stringify(buildMapcnRegistry(resolve(output)), null, 2))
}
