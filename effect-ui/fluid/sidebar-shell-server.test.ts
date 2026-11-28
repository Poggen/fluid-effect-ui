import { expect, test } from 'bun:test'
import { Html, HtmlServer } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { SidebarShell, SidebarTrigger } from './sidebar.js'
import { NavMenu } from './nav-menu.js'
const Shell = Html.component({
  name: 'SidebarServerConsumer',
  model: Schema.Struct({}),
  message: Schema.Never,
}).make({
  init: () => ({}),
  update: ($) => $.model,
  view: (h) =>
    SidebarShell(h, {
      key: 'shell',
      props: { id: 'server-sidebar', variant: 'inset', peek: 'hover' },
      content: () => [
        NavMenu(h, {
          key: 'reports',
          ariaLabel: 'Reports',
          current: 'people',
          items: [
            { value: 'overview', href: '/', label: 'Overview' },
            { value: 'people', href: '/people', label: 'People' },
          ],
        }),
      ],
      inset: (parts) => [SidebarTrigger(h, { parts }), h.main.children('Report content')],
    }),
})
test('owned shell SSR provides the report route and linked external toggle without browser globals', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(Shell, {})
      expect(html).toContain('aria-label="Reports"')
      expect(html).toMatch(/<a[^>]*href="\/people"[^>]*aria-current="page"/)
      expect(html).toContain('aria-controls="server-sidebar-desktop"')
      expect(html).toContain('id="server-sidebar-desktop"')
      expect(html).toContain('Report content')
      expect(html).not.toContain('aria-modal="true"')
    }),
  ))
