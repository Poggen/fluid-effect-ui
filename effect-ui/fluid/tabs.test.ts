import { expect, test } from 'bun:test'
import { Html, HtmlServer } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { Tabs } from './tabs.js'

const Props = Schema.Struct({ value: Schema.String, disabled: Schema.Boolean })
const Consumer = Html.component({
  name: 'FluidTabsConsumer',
  props: Props,
  model: Schema.Null,
  message: Schema.String,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.div.children(
      Tabs(h, {
        key: 'settings',
        value: h.props.value,
        items: [
          { value: 'general', label: 'General', panel: 'General panel' },
          {
            value: 'billing',
            label: 'Billing',
            disabled: h.props.disabled,
            panel: 'Billing panel',
          },
        ],
        onSelected: (value) => value,
        ariaLabel: 'Settings',
        size: 'compact',
        shape: 'pill',
        orientation: 'vertical',
        direction: 'rtl',
      }),
    ),
})

test('SSR provides an accessible vertical RTL tablist, stable panel ids and compact Fluid classes', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(Consumer, {
        value: 'general',
        disabled: true,
      })
      expect(html).toContain('aria-label="Settings"')
      expect(html).toContain('aria-orientation="vertical"')
      expect(html).toContain('dir="rtl"')
      expect(html).toContain('h-7')
      expect(html).toContain('rounded-[20px]')
      expect(html).toContain('aria-disabled="true"')
      const tab = html.match(/<button[^>]+aria-label="General"[^>]*>/u)?.[0]
      const panel = html.match(/<div[^>]+role="tabpanel"[^>]*>/u)?.[0]
      const tabId = tab?.match(/\sid="([^"]+)"/u)?.[1]
      const panelId = panel?.match(/\sid="([^"]+)"/u)?.[1]
      expect(tabId).toBeTruthy()
      expect(panelId).toBeTruthy()
      expect(tab).toContain(`aria-controls="${panelId}"`)
      expect(panel).toContain(`aria-labelledby="${tabId}"`)
      expect(html).toContain('General panel')
      expect(html).not.toContain('Billing panel')
    }),
  ))
