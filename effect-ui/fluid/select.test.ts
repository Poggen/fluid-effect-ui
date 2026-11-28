import { expect, test } from 'bun:test'
import { Html, HtmlServer } from '@effect/ui/html'
import { UiSchema } from '@effect/ui'
import { Effect, Schema } from 'effect'
import { Select } from './select.js'

const Probe = Html.component({
  name: 'GroupedSelectConsumer',
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({ Noop: {} }),
}).make({
  init: () => ({}),
  update: { Noop: ($) => $.model },
  view: (h) =>
    Select(h, {
      key: 'settings',
      ariaLabel: 'Settings',
      groups: [
        { label: 'Preferences', values: ['privacy'] },
        { label: 'Account', values: ['profile', 'email', 'privacy', 'missing'] },
      ],
      props: {
        open: true,
        value: null,
        items: [
          { value: 'profile', label: 'Profile' },
          { value: 'email', label: 'Email', disabled: true },
          { value: 'privacy', label: 'Privacy' },
          { value: 'other', label: 'Other' },
        ],
      },
      onEmit: {
        RequestedOpen: () => undefined,
        RequestedClose: () => undefined,
        Picked: () => undefined,
        Settled: () => undefined,
      },
    }),
})
test('grouped Select exposes labeled option groups without losing ungrouped or disabled choices', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(Probe, {})
      expect(html).toContain('role="group"')
      expect(html).toContain('Account')
      expect(html).toContain('Preferences')
      expect(html).toMatch(/aria-disabled="true"[^>]*[\s\S]*Email/)
      expect(html.match(/>Profile</g)).toHaveLength(1)
      expect(html.match(/>Privacy</g)).toHaveLength(1)
      expect(html.indexOf('>Profile<')).toBeLessThan(html.indexOf('>Email<'))
      expect(html.indexOf('>Email<')).toBeLessThan(html.indexOf('>Privacy<'))
      expect(html.indexOf('>Privacy<')).toBeLessThan(html.indexOf('>Other<'))
    }),
  ))
