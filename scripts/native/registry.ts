import { createHash } from 'node:crypto'
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Schema } from 'effect'
import { moduleReferences, resolveSource } from '../source-graph'
import { adapterFile, effectVersion, preview } from '../../effect-ui/registry-cohort'

export { adapterFile, effectVersion, preview } from '../../effect-ui/registry-cohort'

const project = fileURLToPath(new URL('../..', import.meta.url))
export const installDirectory = 'src/vendor/effect-ui'
export const registryPath = '/r/effect-ui/' + preview
export const effectIntegrity =
  'sha512-F5lnrhVrAME4UWzeguo4Wi7PEKzWB9hLWa23FU1ZN5j3mY0EgJkLw0Oi+7Xu06IS+ek6Lyhop1lT3mN0+f6yvQ=='
export const adapterArchive = 'effect-ui/sdk/' + adapterFile
export const adapterSha256 = createHash('sha256')
  .update(readFileSync(join(project, adapterArchive)))
  .digest('hex')
export const adapterCoreIntegrity =
  'sha512-TuWtM1As1YzkciHUqEgdNho7KbhPYa23LDHAHZTc+Yo+epnKhEYP9EHJxHJaBc0DNqzkAueF+cnNnWSebCIKTQ=='

const entries = {
  fluid: [
    'button.ts',
    'switch.ts',
    'badge.ts',
    'input.ts',
    'color-picker.ts',
    'color-picker-popover.ts',
    'textarea.ts',
    'tabs.ts',
    'popup-dialog.ts',
    'breadcrumb.ts',
    'checkbox.ts',
    'radio-group.ts',
    'select.ts',
    'dropdown.ts',
    'accordion.ts',
    'slider.ts',
    'checkbox-group.ts',
    'card.ts',
    'elevated.ts',
    'banner.ts',
    'confirmation.ts',
    'field.ts',
    'tooltip.ts',
    'trigger-tooltip.ts',
    'table.ts',
    'calendar.ts',
    'date-picker.ts',
    'range-date-picker.ts',
    'combobox.ts',
    'context-menu.ts',
    'sidebar.ts',
    'nav-menu.ts',
    'scroll-area.ts',
    'data-table.ts',
    'filter-toolbar.ts',
    'data-table.css',
    'input-copy.ts',
    'input-group.ts',
    'code-block.ts',
    'carousel-dots.ts',
    'thinking-indicator.ts',
    'chat-message.ts',
    'thinking-steps.ts',
    'ask-user-questions.ts',
    'command-menu.ts',
    'command-menu-dialog.ts',
    'input-message.ts',
    'input-message-files.ts',
    'styles.css',
    'NOTICE',
  ],
  charts: ['index.ts', 'styles.css', 'renderer.css', 'funnel-styles.css', 'NOTICE'],
  ramka: [
    'src/index.ts',
    'src/styles.css',
    'src/gallery/index.ts',
    'src/gallery/styles.css',
    'LICENSE',
    'NOTICE',
    'THIRD-PARTY-NOTICES.md',
  ],
} as const
const externalFramework = new Set(['effect', '@ui-sdk/effect', 'tailwindcss'])
const manifestSchema = Schema.Struct({
  dependencies: Schema.optionalKey(Schema.Record(Schema.String, Schema.String)),
  devDependencies: Schema.optionalKey(Schema.Record(Schema.String, Schema.String)),
})

const packageName = (specifier: string) =>
  specifier
    .split('/')
    .slice(0, specifier.startsWith('@') ? 2 : 1)
    .join('/')

export const buildEffectUiRegistry = (output: string) => {
  const directory = join(output, registryPath)
  mkdirSync(directory, { recursive: true })
  copyFileSync(join(project, adapterArchive), join(directory, adapterFile))
  const write = (name: string, value: unknown) =>
    writeFileSync(join(directory, name + '.json'), JSON.stringify(value, null, 2) + '\n')
  mkdirSync(join(directory, 'install'), { recursive: true })
  write('install/package', { dependencies: { effect: effectVersion } })
  const families = Object.entries(entries).map(([family, roots]) => {
    const source = resolve(project, 'effect-ui', family)
    const { dependencies = {}, devDependencies = {} } = Schema.decodeUnknownSync(manifestSchema)(
      JSON.parse(readFileSync(join(source, 'package.json'), 'utf8')),
    )
    return { family, roots, source, pins: dependencies, devDependencies }
  })
  const isolated = new Set<string>()
  const versions = new Map<string, string>()
  for (const { pins } of families)
    for (const [name, version] of Object.entries(pins)) {
      const previous = versions.get(name)
      if (previous !== undefined && previous !== version) isolated.add(name)
      versions.set(name, version)
    }

  const packages = families.map(({ family, roots, source, pins, devDependencies }) => {
    const files = new Map<string, string>()
    const dependencies = new Set<string>()
    const remaining = roots.map((root) => resolve(source, root))
    while (remaining.length > 0) {
      const file = remaining.pop()
      if (file === undefined || files.has(file)) continue
      if (!file.startsWith(source + sep)) throw new Error('Source escapes native family: ' + file)
      const content = readFileSync(file, 'utf8')
      let installed = content
      if (file.endsWith('.js')) {
        const declaration = file.slice(0, -3) + '.d.ts'
        if (existsSync(declaration)) remaining.push(declaration)
      }
      const references = moduleReferences(file.endsWith('.js') ? file + '.ts' : file, content)
      for (const { value, start, end } of references.toSorted(
        (left, right) => right.start - left.start,
      )) {
        if (value.startsWith('.')) {
          remaining.push(resolveSource(dirname(file), value))
          continue
        }
        const name = packageName(value)
        if (externalFramework.has(name)) continue
        const pin = pins[name]
        if (pin === undefined)
          throw new Error('Undeclared native dependency: ' + family + ' → ' + value)
        if (isolated.has(name)) {
          if (file.endsWith('.css')) throw new Error('Cannot alias CSS package: ' + name)
          const alias = name + '-effect-ui-' + family
          dependencies.add(alias + '@npm:' + name + '@' + pin)
          installed =
            installed.slice(0, start) + alias + value.slice(name.length) + installed.slice(end)
        } else {
          dependencies.add(name + '@' + pin)
          const typesName = '@types/' + name.replace(/^@/u, '').replace('/', '__')
          const typesPin = devDependencies[typesName]
          if (typesPin !== undefined) dependencies.add(typesName + '@' + typesPin)
        }
      }
      files.set(file, installed)
    }
    const item = {
      $schema: 'https://ui.shadcn.com/schema/registry-item.json',
      name: family,
      type: 'registry:item',
      title: 'Effect UI ' + family,
      description: 'Local preview of the migrated ' + family + ' subset.',
      dependencies: [...dependencies].sort(),
      registryDependencies: [],
      files: [...files.entries()]
        .sort(([left], [right]) => left.localeCompare(right))
        .map(([file, content]) => ({
          path: relative(project, file),
          target: join(installDirectory, family, relative(source, file)),
          type: 'registry:file',
          content,
        })),
      meta: {
        cohort: preview,
        effect: effectVersion,
        effectIntegrity,
        ...(family === 'fluid' && { adapterFile, adapterSha256, adapterCoreIntegrity }),
      },
    }
    write(family, item)
    return item
  })
  write('registry', {
    $schema: 'https://ui.shadcn.com/schema/registry.json',
    name: 'effect-ui-visuals',
    homepage: 'https://github.com/Poggen/fluid-effect-ui',
    items: packages.map(({ files, ...item }) => ({
      ...item,
      files: files.map(({ content: _content, ...file }) => file),
    })),
  })
  return packages.map(({ name, files }) => ({
    name,
    files: files.length,
    sha256: createHash('sha256')
      .update(readFileSync(join(directory, name + '.json')))
      .digest('hex'),
  }))
}

if (import.meta.main) {
  const output = process.argv[2] ?? process.env.SHOWCASE_OUT_DIR ?? 'effect-ui/showcase/dist'
  console.log(JSON.stringify(buildEffectUiRegistry(resolve(output)), null, 2))
}
