import { expect, test } from 'bun:test'
import { Html, HtmlServer } from '@effect/ui/html'
import { UiSchema } from '@effect/ui'
import { Effect, Schema } from 'effect'
import { Button, LinkButton } from './button.js'
import { Switch } from './switch.js'

const Message = UiSchema.TaggedEnum({ Save: {}, Notify: { checked: Schema.Boolean } })
const Form = Html.component({
  name: 'FluidConsumerContract',
  model: Schema.Struct({}),
  message: Message,
}).make({
  init: () => ({}),
  update: { Save: ($) => $.model, Notify: ($) => $.model },
  view: (h) =>
    h.div.children(
      Button(h, { loading: true, children: ['Save'], onPress: Message.Save() }),
      Switch(h, {
        key: 'notify',
        props: { id: 'notify', label: 'Notifications', checked: true },
        onEmit: ({ checked }) => Message.Notify({ checked }),
      }),
    ),
})

test('consumer contract SSR keeps the busy button name and switch accessible state', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(Form, {})
      expect(html).toMatch(/<button[^>]*aria-busy="true"[^>]*disabled/)
      expect(html).toContain('Save')
      const toggle = html.match(/<button[^>]*role="switch"[^>]*>/)?.[0]
      expect(toggle).toContain('aria-checked="true"')
      expect(toggle).toContain('aria-labelledby="notify-label"')
      expect(html).toContain('role="switch"')
      expect(html).toContain('for="notify"')
    }),
  ))

const Shortcuts = Html.component({
  name: 'FluidButtonShortcutContract',
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) =>
    h.div.children(
      Button(h, { children: ['Add'], shortcut: '⌘↵' }),
      Button(h, { children: ['Search'], variant: 'secondary', shortcut: ['Ctrl', 'K'] }),
      Button(h, { buttonSize: 'icon', ariaLabel: 'Save', children: ['+'], shortcut: '⌘S' }),
      LinkButton(h, { href: '/docs', children: ['Documentation'], shortcut: ['Page Up'] }),
    ),
})

test('button shortcut caps preserve labels, platform key names and icon-only presentation in SSR', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(Shortcuts, {})
      expect(html).toContain('aria-keyshortcuts="Meta+Enter"')
      expect(html).toContain('aria-keyshortcuts="Control+K"')
      expect(html).toContain('aria-keyshortcuts="Page Up"')
      expect(html).not.toContain('aria-keyshortcuts="Meta+S"')
      expect(html).toMatch(/<span aria-hidden="true"[^>]*>[^]*?<kbd[^>]*>⌘<\/kbd>/)
      expect(html).toContain('href="/docs"')
    }),
  ))
