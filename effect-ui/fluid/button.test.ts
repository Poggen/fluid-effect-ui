import { expect, test } from 'bun:test'
import { Html, HtmlServer } from '@effect/ui/html'
import { UiSchema } from '@effect/ui'
import { Effect, Schema } from 'effect'
import { Button } from './button.js'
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
      expect(html).toMatch(/<button[^>]*aria-checked="true"[^>]*aria-labelledby="notify-label"/)
      expect(html).toContain('role="switch"')
      expect(html).toContain('for="notify"')
    }),
  ))
