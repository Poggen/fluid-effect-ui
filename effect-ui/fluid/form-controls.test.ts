import { expect, test } from 'bun:test'
import { Html, HtmlServer } from '@effect/ui/html'
import { UiSchema } from '@effect/ui'
import { Locator, Scene } from '@effect/ui/testing'
import { Effect, Schema } from 'effect'
import { Badge } from './badge.js'
import { Input } from './input.js'
import { InitializeTextareaDefault, Textarea } from './textarea.js'

const Message = UiSchema.TaggedEnum({ Edited: { value: Schema.String } })
const Props = Schema.Struct({
  value: Schema.String,
  disabled: Schema.Boolean,
  readOnly: Schema.Boolean,
})
const Form = Html.component({
  name: 'FluidTextControlsConsumer',
  props: Props,
  model: Schema.Struct({ edits: Schema.Number }),
  message: Message,
}).make({
  init: () => ({ edits: 0 }),
  update: { Edited: ($) => $.evolve({ edits: $.model.edits + 1 }) },
  view: (h, model) =>
    h.form.children(
      h.label.attr('for', 'title').children('Title'),
      Input(h, { ...h.props, id: 'title', name: 'title', onUpdate: Message.Edited }),
      h.label.attr('for', 'body').children('Body'),
      Textarea(h, {
        ...h.props,
        id: 'body',
        name: 'body',
        appearance: 'editor',
        shape: 'pill',
        size: 'compact',
        invalid: true,
        describedBy: 'error',
        onUpdate: Message.Edited,
      }),
      h.span.id('error').children('Check the content'),
      Badge(h, { variant: 'dot', color: 'green', badgeSize: 'sm', children: ['Ready'] }),
      h.output.children(String(model.edits)),
    ),
})
const props = { value: '<saved>& value', disabled: false, readOnly: false }

test('SSR preserves saved form values, labels, validity, density and status text', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(Form, props)
      expect(html).toContain('for="title"')
      expect(html).toContain('name="title"')
      expect(html).toContain('value="&lt;saved&gt;&amp; value"')
      expect(html).toMatch(/<textarea[^>]*aria-invalid="true"[^>]*aria-describedby="error"/)
      expect(html).toContain('&lt;saved&gt;&amp; value</textarea>')
      expect(html).toContain('font-mono')
      expect(html).toContain('pointer-coarse:text-[16px]')
      expect(html).toContain('Ready')
      expect(html).toContain('aria-hidden="true"')
    }),
  ))

test('edits request updates while values stay authoritative in the parent', () =>
  Effect.runSync(
    Effect.scoped(
      Effect.gen(function* () {
        const scene = yield* Scene.make(Form, props)
        scene
          .expectMount(InitializeTextareaDefault({ value: props.value }))
          .fire(Locator.tag('input'), 'input', { value: 'proposed' })
          .expect(Locator.tag('output'))
          .toHaveText('1')
          .fire(Locator.tag('textarea'), 'input', { value: 'proposed body' })
          .expect(Locator.tag('output'))
          .toHaveText('2')
        expect(scene.current.get(Locator.tag('input')).props?.value).toBe(props.value)
        expect(scene.current.get(Locator.tag('textarea')).props?.value).toBe(props.value)
        scene
          .props({ ...props, value: 'accepted' })
          .expectMount(InitializeTextareaDefault({ value: 'accepted' }))
        expect(scene.current.get(Locator.tag('input')).props?.value).toBe('accepted')
        expect(scene.current.get(Locator.tag('textarea')).props?.value).toBe('accepted')
      }),
    ),
  ))

test('read-only and disabled controls preserve native form semantics', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(Form, {
        ...props,
        readOnly: true,
        disabled: true,
      })
      expect(html).toMatch(/<input[^>]*readonly[^>]* disabled/)
      expect(html).toMatch(/<textarea[^>]*disabled[^>]*readonly/)
    }),
  ))
