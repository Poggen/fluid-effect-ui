import { expect, test } from 'bun:test'
import { Toolbar } from '@ui-sdk/effect/toolbar'
import { Tooltip } from '@ui-sdk/effect/tooltip'
import { Effect, Schema } from 'effect'
import { Html, HtmlServer } from 'effect/ui/html'

const Consumer = Html.component({
  name: 'AuthoredSlotConsumer',
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.children(
      Tooltip(h, {
        key: 'hint',
        view: (parts) =>
          parts
            .trigger(h.button.attr('data-slot', 'report-menu-trigger'))
            .children('Report actions'),
      }),
      Toolbar(h, {
        key: 'toolbar',
        view: (parts) =>
          parts
            .root(h.div.attr('aria-label', 'Report toolbar'))
            .children(
              parts.button(h.button.attr('data-slot', 'report-action')).children('Apply report'),
              parts.input(h.input.attr('data-slot', 'report-search')),
            ),
      }),
    ),
})

test('adapter tooltip and toolbar preserve composed authored data slots', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(Consumer, {})
      expect(html).toMatch(/<button[^>]*data-slot="report-menu-trigger"[^>]*>Report actions/)
      expect(html).toMatch(/<button[^>]*data-slot="report-action"[^>]*>Apply report/)
      expect(html).toMatch(/<input[^>]*data-slot="report-search"/)
      expect(html).toContain('role="toolbar"')
    }),
  ))
