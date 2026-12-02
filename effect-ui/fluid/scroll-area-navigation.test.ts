import { expect, test } from 'bun:test'
import { Html, HtmlServer } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { NavMenu } from './nav-menu.js'
import { ScrollArea } from './scroll-area.js'
const Consumer = Html.component({
  name: 'ScrollNavServer',
  model: Schema.Struct({}),
  message: Schema.Never,
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    h.main.children(
      NavMenu(h, {
        key: 'reports',
        ariaLabel: 'Reports',
        current: 'people',
        items: [
          { value: 'overview', label: 'Overview', href: '/' },
          { value: 'people', label: 'People', href: '/people' },
          { value: 'disabled', label: 'Disabled', href: '/disabled', disabled: true },
        ],
      }),
      ScrollArea(h, {
        key: 'report-scroll',
        ariaLabel: 'Report content',
        orientation: 'both',
        direction: 'rtl',
        fade: true,
        dividers: true,
        children: [h.p.children('Report summary')],
      }),
    ),
})
test('SSR retains real route links, accepted route semantics and accessible scroll content without DOM globals', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(Consumer, {})
      expect(html).toMatch(/<nav[^>]*aria-label="Reports"/)
      expect(html).toMatch(/<a[^>]*href="\/people"[^>]*aria-current="page"/)
      expect(html.match(/aria-current="page"/g)).toHaveLength(1)
      expect(html).toMatch(/<a[^>]*aria-disabled="true"[^>]*tabindex="-1"/)
      expect(html).not.toContain('href="/disabled"')
      expect(html).toContain('data-slot="scroll-area-viewport"')
      expect(html).toContain('aria-label="Report content"')
      expect(html).toContain('dir="rtl"')
      expect(html).toContain('Report summary')
    }),
  ))
