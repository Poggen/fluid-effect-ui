import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { classesInCss, hookPattern, nativeMarkerHooks } from './style-hooks'

const parsed = classesInCss(
  `.actual:is(.nested, [data-value=".not-a-class"]) { & .child {} } .escaped\\:name {}`,
  'probe.css',
)
assert.deepEqual([...parsed].sort(), ['actual', 'child', 'escaped:name', 'nested'])
const hooks = new RegExp(hookPattern(), 'u')
assert.ok(hooks.test('fluid-calendar-day'))
assert.equal(hooks.test('fluid-calendar-day-typo'), false)
for (const { names } of nativeMarkerHooks)
  for (const name of names) {
    assert.equal(new RegExp('^(?:' + names.join('|') + ')$', 'u').test(name + '-typo'), false)
  }

const directory = mkdtempSync(path.resolve('effect-ui/showcase/src/.native-style-'))
const preamble = `export declare const h: { div: { class: (...value: unknown[]) => unknown } };
export declare const cn: (...value: unknown[]) => string;
export declare const Control: (...value: unknown[]) => unknown;
export declare const active: boolean;
`
const cases = [
  { name: 'direct', source: "h.div.class('text-forground')", rule: 'no-unknown-classes' },
  { name: 'chain', source: "h.div.class('p-2').class('bg-backgrund')", rule: 'no-unknown-classes' },
  { name: 'conditional', source: "cn({ 'text-forground': active })", rule: 'no-unknown-classes' },
  {
    name: 'prop',
    source: "Control(h, { triggerClassName: 'bg-backgrund' })",
    rule: 'no-unknown-classes',
  },
  {
    name: 'constant',
    source: "export const inputClassName = 'text-forground'",
    rule: 'no-unknown-classes',
  },
  { name: 'conflict', source: "h.div.class('p-2 p-4')", rule: 'no-conflicting-classes' },
  {
    name: 'hook-typo',
    source: "h.div.class('fluid-calendar-day-typo')",
    rule: 'no-unknown-classes',
  },
  {
    name: 'marker-typo',
    source: "h.div.class('lucide-calendar-typo')",
    rule: 'no-unknown-classes',
  },
  { name: 'suppression', source: '// @ts-ignore\nexport const value = 1', rule: 'ban-ts-comment' },
  { name: 'nocheck', source: '// @ts-nocheck\nexport const value = 1', rule: 'ban-ts-comment' },
  {
    name: 'production-expect',
    source: '// @ts-expect-error: documented invalid input\nexport const value = 1',
    rule: 'ban-ts-comment',
  },
  {
    name: 'valid',
    source:
      "h.div.class('bg-background text-foreground p-2 fluid-calendar-day [--custom:2px]'); cn({ 'bg-surface-2': active }); Control(h, { className: 'text-foreground' })",
  },
  {
    name: 'test-expect',
    file: 'described.test.ts',
    source: '// @ts-expect-error: deliberately invalid compiler input\nexport const value = 1',
  },
  {
    name: 'short-expect',
    file: 'short.test.ts',
    source: '// @ts-expect-error: bad\nexport const value = 1',
    rule: 'ban-ts-comment',
  },
]
try {
  const files = cases.map((fixture) => {
    const file = path.join(directory, fixture.file ?? fixture.name + '.ts')
    writeFileSync(file, preamble + fixture.source)
    return file
  })
  const result = Bun.spawnSync(
    [path.resolve('node_modules/.bin/oxlint'), '--deny-warnings', '--threads=1', ...files],
    { stdout: 'pipe', stderr: 'pipe' },
  )
  const output = result.stdout.toString() + result.stderr.toString()
  mkdirSync(path.resolve('.verification'), { recursive: true })
  writeFileSync(path.resolve('.verification/native-style-controls.log'), output)
  for (const [index, fixture] of cases.entries()) {
    const file = files[index]
    assert.ok(file)
    const diagnostics = output
      .split('\n')
      .filter((line) => line.includes(path.relative(process.cwd(), file) + ':'))
    if (fixture.rule)
      assert.ok(
        diagnostics.some((line) => line.includes(fixture.rule)),
        fixture.name + ': ' + output,
      )
    else assert.deepEqual(diagnostics, [], fixture.name + ': ' + output)
  }
  assert.notEqual(result.exitCode, 0, 'Negative controls must fail lint')
  console.log(
    `Native utility/suppression controls passed: ${cases.length} cases; parsed CSS hooks and exact marker typo controls.`,
  )
} finally {
  rmSync(directory, { recursive: true })
}
