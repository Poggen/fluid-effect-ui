import { expect, test } from 'bun:test'
import { UiSchema } from '@effect/ui'
import { Html, HtmlServer } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { Banner, BannerProps, BannerTitle, BannerDescription } from './banner.js'

const Message = UiSchema.TaggedEnum({ Ignored: {} })
const App = Html.component({
  name: 'BannerSSRContract',
  props: BannerProps,
  model: Schema.Struct({}),
  message: Message,
}).make({
  init: () => ({}),
  update: { Ignored: ($) => $.model },
  view: (h) =>
    h.div.children(
      Banner(h, {
        props: h.props,
        described: true,
        dismissible: true,
        dismissLabel: 'Dismiss notice',
        onEmit: () => Message.Ignored(),
        children: [
          BannerTitle(h, { children: ['Review required'] }),
          BannerDescription(h, { children: ['Check the report totals.'] }),
        ],
      }),
    ),
})
test('banner SSR keeps live roles, explicit described layout and initially closed content absent without browser resources', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      for (const status of ['default', 'info', 'success', 'warning', 'error'] satisfies Array<
        NonNullable<typeof BannerProps.Type.status>
      >) {
        const { html } = yield* HtmlServer.renderToHtml(App, {
          open: true,
          status,
          contrast: 'high',
          variant: 'fixed',
        })
        expect(html).toContain(
          `role="${status === 'warning' || status === 'error' ? 'alert' : 'status'}"`,
        )
        expect(html).toMatch(/data-described(?:="")? /)
        expect(html).toContain('data-contrast="high"')
        expect(html).toContain('data-variant="fixed"')
        expect(html).toContain('aria-label="Dismiss notice"')
        expect(html).toContain('Review required')
      }
      const { html } = yield* HtmlServer.renderToHtml(App, { open: false })
      expect(html).not.toContain('Review required')
      expect(html).not.toContain('role="status"')
    }),
  ))
