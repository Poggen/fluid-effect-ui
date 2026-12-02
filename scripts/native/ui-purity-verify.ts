import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, realpathSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

const component = (
  init: string,
  extra = '',
  update = '($) => $.model',
  render = 'view: (h) => h.div()',
) => `
import { Html } from 'effect/ui/html'
import { Command } from 'effect/ui'
import { DateTime, Effect, Schema, Stream } from 'effect'
${extra}
export const Demo = Html.component({ name: 'PurityControl', model: Schema.Number, message: Schema.Number }).make({
  init: () => ${init}, update: ${update}, ${render},
})`

const cases = [
  {
    name: 'browser-store-member-alias',
    source: component('store.getItem("key")', 'const store = window.localStorage'),
    rule: 'native-lifecycle-io',
  },
  {
    name: 'browser-document-alias',
    source: component('doc.title.length', 'const doc = document'),
    rule: 'native-lifecycle-io',
  },
  {
    name: 'shadowed-browser-store',
    source: component(
      'store.getItem("key").length',
      'const window = { localStorage: { getItem: (_key: string) => "value" } }; const store = window.localStorage',
    ),
    rule: undefined,
  },
  {
    name: 'production-browser-name',
    file: 'heading-font-browser.ts',
    source: `import { Effect } from 'effect'; export const hidden = Effect.runSync`,
    rule: 'runtime-owner',
  },
  {
    name: 'production-render-name',
    file: 'features/feature-render.ts',
    source: `import { Effect } from 'effect'; export const hidden = Effect.runFork`,
    rule: 'runtime-owner',
  },
  {
    name: 'mapcn-source-runner',
    file: '../../mapcn/src/map-host.ts',
    source: `import { runSync as execute, void as unit } from 'effect/Effect'; export const start = () => execute(unit)`,
    rule: 'runtime-owner',
  },
  {
    name: 'mapcn-block-clock',
    file: '../../mapcn/blocks/map-card.ts',
    source: component('Date.now()'),
    rule: 'native-lifecycle-io',
  },
  {
    name: 'runner-reexport',
    source: `export { runFork as hidden } from 'effect/Effect'`,
    rule: 'runtime-owner',
  },
  {
    name: 'unsafe-clock',
    source: component('DateTime.toEpochMillis(DateTime.nowUnsafe())'),
    rule: 'native-unsafe-clock',
  },
  {
    name: 'unsafe-clock-import',
    source: `import { nowUnsafe as read } from 'effect/DateTime'; export const value = read()`,
    rule: 'native-unsafe-clock',
  },
  {
    name: 'unsafe-clock-alias',
    source: component('read()', 'const { nowUnsafe: read } = DateTime'),
    rule: 'native-unsafe-clock',
  },
  {
    name: 'unsafe-clock-namespace',
    source: `import * as E from 'effect'; const dt = E.DateTime; const read = dt.nowUnsafe; export const value = read()`,
    rule: 'native-unsafe-clock',
  },
  { name: 'date-read', source: component('Date.now()'), rule: 'native-lifecycle-io' },
  {
    name: 'date-alias',
    source: component('read()', 'const read = Date.now'),
    rule: 'native-lifecycle-io',
  },
  { name: 'date-new', source: component('new Date().getTime()'), rule: 'native-lifecycle-io' },
  { name: 'random', source: component('Math.random()'), rule: 'native-lifecycle-io' },
  { name: 'browser', source: component('window.innerWidth'), rule: 'native-lifecycle-io' },
  {
    name: 'browser-alias',
    source: component('browser.innerWidth', 'const browser = window'),
    rule: 'native-lifecycle-io',
  },
  {
    name: 'update-io',
    source: component('0', '', '($) => { fetch("/report"); return $.model }'),
    rule: 'native-lifecycle-io',
  },
  {
    name: 'argument-io',
    source: component('0', '', '($) => { Effect.succeed(Date.now()); return $.model }'),
    rule: 'native-lifecycle-io',
  },
  {
    name: 'headless-part-io',
    source: component(
      '0',
      '',
      '($) => $.model',
      `parts: (p) => ({
        trigger: p.part('button', (node) => node.attr('data-width', String(window.innerWidth))),
      })`,
    ),
    rule: 'native-lifecycle-io',
  },
  {
    name: 'eager-command-argument',
    source: component(
      '0',
      '',
      `($) => {
        const Read = Command.make(document.title, {}, () => Effect.succeed(0))
        return $.run(Read.make({}))
      }`,
    ),
    rule: 'native-lifecycle-io',
  },
  {
    name: 'runner',
    source: `import { Effect } from 'effect'; export const run = Effect.runPromise(Effect.void)`,
    rule: 'runtime-owner',
  },
  {
    name: 'runner-import-alias',
    source: `import { runSync as execute, void as unit } from 'effect/Effect'; export const result = execute(unit)`,
    rule: 'runtime-owner',
  },
  {
    name: 'runner-destructure',
    source: `import { Effect as E } from 'effect'; const { runFork: execute } = E; export const result = execute(E.void)`,
    rule: 'runtime-owner',
  },
  {
    name: 'runner-with-bound',
    source: `import { Context, Effect } from 'effect'; const execute = Effect.runPromiseWith.bind(undefined, Context.empty()); export const run = () => execute()(Effect.void)`,
    rule: 'runtime-owner',
  },
  {
    name: 'managed-runtime',
    source: `import { Layer, ManagedRuntime as Runtime } from 'effect'; export const runtime = Runtime.make(Layer.empty)`,
    rule: 'runtime-owner',
  },
  {
    name: 'managed-runtime-member-alias',
    source: `import type { ManagedRuntime } from 'effect/ManagedRuntime'; import { Effect } from 'effect'; declare const runtime: ManagedRuntime<never, never>; const execute = runtime.runPromise.bind(runtime); export const run = () => execute(Effect.void)`,
    rule: 'runtime-owner',
  },
  {
    name: 'explicit-date',
    source: component("new Date('2026-04-01T00:00:00Z').getTime()"),
    rule: undefined,
  },
  {
    name: 'pure-alias',
    source: component(
      'read()',
      'const DateTime = { nowUnsafe: () => 1 }; const read = DateTime.nowUnsafe',
    ).replace('DateTime, Effect', 'Effect'),
    rule: undefined,
  },
  {
    name: 'pure-browser-name',
    source: component('window.innerWidth', 'const window = { innerWidth: 42 }'),
    rule: undefined,
  },
  {
    name: 'owned-effect',
    source: component(
      '0',
      '',
      '($) => { const task = Effect.sync(() => window.innerWidth + Date.now()); return $.model }',
    ),
    rule: undefined,
  },
  {
    name: 'owned-effect-alias',
    source: component(
      '0',
      'const defer = Effect.sync',
      '($) => { const task = defer(() => localStorage.getItem("key")); return $.model }',
    ),
    rule: undefined,
  },
  {
    name: 'owned-stream',
    source: component(
      '0',
      '',
      '($) => { const stream = Stream.map(Stream.succeed(0), () => Date.now()); return $.model }',
    ),
    rule: undefined,
  },
  {
    name: 'owned-headless-mount',
    source: component(
      '0',
      `import { make as makeMount } from 'effect/ui/Mount'`,
      '($) => $.model',
      `parts: (p) => ({
        trigger: p.part('button', (node) => {
          const Measure = makeMount('Measure', {}, () => Effect.succeed(window.innerWidth))
          return node.onMount(Measure({}))
        }),
      })`,
    ),
    rule: undefined,
  },
  {
    name: 'owned-command',
    source: component(
      '0',
      '',
      `($) => {
        const Measure = Command.make('Measure', {}, () => Effect.succeed(window.innerWidth))
        return $.run(Measure.make({}))
      }`,
    ),
    rule: undefined,
  },
  {
    name: 'root',
    file: 'client.ts',
    source: `import { Effect, Fiber } from 'effect'; const fiber = Effect.runFork(Effect.void); Effect.runFork(Fiber.interrupt(fiber))`,
    rule: undefined,
  },
  {
    name: 'foreign-host',
    file: '../../prerender.ts',
    source: `import { Effect } from 'effect'; export const run = Effect.runPromise(Effect.void)`,
    rule: undefined,
  },
  {
    name: 'browser-fixture',
    file: '../../fluid/control-browser-entry.ts',
    source: component('DateTime.toEpochMillis(DateTime.nowUnsafe())'),
    rule: undefined,
  },
]

const root = realpathSync(mkdtempSync(path.join(tmpdir(), 'native-ui-purity-')))

try {
  const config = path.join(root, 'oxlint.json')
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

  const files = cases.map((fixture) => {
    const file = path.resolve(
      root,
      fixture.name,
      'effect-ui/showcase/src',
      fixture.file ?? `features/${fixture.name}.ts`,
    )

    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, fixture.source)

    return file
  })

  const began = performance.now()
  const result = Bun.spawnSync(
    [
      path.resolve('node_modules/.bin/oxlint'),
      '--config',
      config,
      '--threads=1',
      '--no-ignore',
      '--format=json',
      ...files,
    ],
    { stdout: 'pipe', stderr: 'pipe' },
  )
  const output = JSON.parse(result.stdout.toString())
  const diagnostics: { file: string; rule: string }[] = output.diagnostics.map(
    (diagnostic: { filename: string; message: string }) => ({
      file: path.resolve(diagnostic.filename),
      rule: /\[([^\]]+)\]/u.exec(diagnostic.message)?.[1] ?? diagnostic.message,
    }),
  )
  assert.ok(result.exitCode === 1, result.stderr.toString())

  for (const [index, fixture] of cases.entries()) {
    const found = diagnostics.filter((diagnostic) => diagnostic.file === files[index])
    assert.equal(
      found.some((diagnostic) => diagnostic.rule === fixture.rule),
      fixture.rule !== undefined,
      `${fixture.name}: ${JSON.stringify(found)}`,
    )

    if (fixture.rule === undefined) {
      assert.deepEqual(found, [], fixture.name)
    }
  }

  console.log(
    `Native UI purity controls passed in ${Math.round(performance.now() - began)} ms: ${cases.filter((fixture) => fixture.rule !== undefined).length} rejections, ${cases.filter((fixture) => fixture.rule === undefined).length} controls.`,
  )
} finally {
  rmSync(root, { recursive: true })
}
