import { expect, test } from 'bun:test'
import { Html, HtmlServer } from '@effect/ui/html'
import { UiSchema } from '@effect/ui'
import { Effect, Schema } from 'effect'
import { Window } from 'happy-dom'
import { CommandMenu, commandMenuRows, defaultCommandMenuFilter } from './command-menu.js'
const items = [
  {
    value: 'a',
    label: 'Alpha',
    description: 'First report',
    group: 'Reports',
    keywords: ['usage'],
  },
  { value: 'b', label: 'Beta', group: 'Settings' },
  { value: 'c', label: 'Gamma', group: 'Reports', disabled: true },
]
test('command search matches every word across label, description and keywords', () => {
  expect(
    defaultCommandMenuFilter(
      { value: 'a', label: 'Alpha', description: 'First report', keywords: ['usage'] },
      'USAGE first',
    ),
  ).toBe(true)
  expect(
    defaultCommandMenuFilter(
      { value: 'a', label: 'Alpha', description: 'First report', keywords: ['usage'] },
      'first unknown',
    ),
  ).toBe(false)
  expect(commandMenuRows(items, 'usage').map((item) => item.value)).toEqual(['a'])
})
test('suggestions are unique and grouped before remaining source groups', () => {
  expect(
    commandMenuRows(items, '', ['b', 'missing']).map((item) => [item.value, item.group]),
  ).toEqual([
    ['b', 'Suggestions'],
    ['a', 'Reports'],
    ['c', 'Reports'],
  ])
})
const Probe = Html.component({
  name: 'CommandSsr',
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({ Noop: {} }),
}).make({
  init: () => ({}),
  update: { Noop: ($) => $.model },
  view: (h) =>
    CommandMenu(h, {
      key: 'command',
      props: {
        id: 'commands',
        items: [{ value: 'disabled', label: 'Unavailable action', disabled: true }, ...items],
        query: '',
      },
      ariaLabel: 'Find command',
      size: 'compact',
      onEmit: {
        RequestedOpen: () => undefined,
        RequestedClose: () => undefined,
        RequestedInputValue: () => undefined,
        Picked: () => undefined,
        Highlighted: () => undefined,
        Settled: () => undefined,
      },
    }),
})
test('SSR emits grouped commands and points keyboard users at the first enabled action', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(Probe, {})
      expect(html).toContain('role="combobox"')
      expect(html).toContain('aria-label="Find command"')
      expect(html).toContain('role="listbox"')
      expect(html).toContain('aria-disabled="true"')
      expect(html).toContain('h-10 gap-2 px-3')
      expect(html).toContain('h-7')
      expect(html).toContain('Reports')
      const document = new Window().document
      document.body.innerHTML = html
      const activeId = document
        .querySelector('[role=combobox]')
        ?.getAttribute('aria-activedescendant')
      const option = document.getElementById(activeId ?? '')
      expect(option?.getAttribute('role')).toBe('option')
      expect(option?.getAttribute('aria-selected')).toBe('true')
      expect(option?.textContent).toContain('Alpha')
    }),
  ))
