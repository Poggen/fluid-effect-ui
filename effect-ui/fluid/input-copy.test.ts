import { expect, test } from 'bun:test'
import { Html, HtmlServer } from '@effect/ui/html'
import { UiSchema } from '@effect/ui'
import { Locator, Scene } from '@effect/ui/testing'
import { Effect, Schema } from 'effect'
import { InputCopy, InputCopyWrite } from './input-copy.js'
import { InputField, InputGroup } from './input-group.js'

const Message = UiSchema.TaggedEnum({ Edited: { value: Schema.String }, Copied: {}, Failed: {} })
const App = Html.component({
  name: 'InputCopyGroupContract',
  model: Schema.Struct({ value: Schema.String, result: Schema.String }),
  message: Message,
}).make({
  init: () => ({ value: 'saved', result: '' }),
  update: {
    Edited: ($, { value }) => $.evolve({ value }),
    Copied: ($) => $.evolve({ result: 'success' }),
    Failed: ($) => $.evolve({ result: 'failure' }),
  },
  view: (h, model) =>
    h.main.children(
      InputGroup(h, {
        children: [
          InputField(h, {
            id: 'name',
            value: model.value,
            label: 'Name',
            error: 'Required',
            onUpdate: Message.Edited,
          }),
        ],
      }),
      InputCopy(h, {
        props: { id: 'copy', value: model.value, label: 'Token', variant: 'button' },
        onEmit: { Copied: () => Message.Copied(), CopyFailed: () => Message.Failed() },
      }),
      h.output.children(model.result),
    ),
})
test('SSR keeps native field associations, saved values and copy labels without browser authority', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(App, {}).pipe(
        Effect.provide(InputCopyWrite.toLayer(() => Effect.die('SSR must not write clipboard'))),
      )
      expect(html).toContain('for="name"')
      expect(html).toContain('aria-describedby="name-error"')
      expect(html).toContain('id="name-error" role="alert"')
      expect(html).toContain('value="saved"')
      expect(html).toContain('aria-labelledby="copy-button copy-label"')
    }),
  ))
test('copy completion emits truthful success/failure', () =>
  Effect.runSync(
    Effect.scoped(
      Effect.sync(() => {
        for (const ok of [true, false]) {
          const scene = Scene.start(InputCopy, {
            id: 'copy',
            value: 'new token',
            variant: 'button',
          })
          scene
            .fire(Locator.tag('button'), 'click', {})
            .expectExact(InputCopyWrite.make({ value: 'new token', generation: 1 }))
            .resolve(InputCopyWrite, { _tag: 'Completed', ok, generation: 1 })
            .emitted(ok ? { _tag: 'Copied' } : { _tag: 'CopyFailed' })
            .expect(Locator.tag('button'))
            .toHaveAttribute('aria-label', ok ? 'Copied' : 'Copy failed')
        }
      }),
    ),
  ))
