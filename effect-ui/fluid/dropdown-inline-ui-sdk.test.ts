import { expect, test } from 'bun:test'
import { Html, HtmlServer } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { DropdownInline } from './dropdown-inline.js'
const Consumer = Html.component({
  name: 'InlineMenuServer',
  model: Schema.Struct({}),
  message: Schema.Never,
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    DropdownInline(h, {
      key: 'actions',
      ariaLabel: 'Report actions',
      sections: [
        {
          label: 'Actions',
          items: [
            { value: 'copy', label: 'Copy' },
            { value: 'disabled', label: 'Disabled', disabled: true },
          ],
        },
        { label: 'Display', items: [{ value: 'grid', label: 'Grid', checked: true }] },
      ],
      onPicked: () => undefined,
    }),
})
test('SSR retains named inline groups, controlled pressed state and a real disabled button', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(Consumer, {})
      expect(html).toMatch(/role="group"[^>]*aria-label="Report actions"/)
      expect(html).toContain('aria-label="Actions"')
      expect(html).toContain('aria-label="Display"')
      expect(html).toMatch(/<button[^>]*disabled[^>]*>[^<]*<span[^>]*>Disabled/)
      expect(html).toContain('aria-pressed="true"')
      expect(html).toContain('data-slot="dropdown-inline"')
    }),
  ))
