import { expect, test } from 'bun:test'
import { UiSchema } from '@effect/ui'
import { Html, HtmlServer } from '@effect/ui/html'
import { Locator, TestHost } from '@effect/ui/testing'
import { HtmlLocator, HtmlPlay, HtmlScene } from '@effect/ui/html/testing'
import { Dialog as NativeDialog } from '@effect/ui-kit'
import { Effect, Schema } from 'effect'
import { Dialog, DialogEvents, MakeModalBackgroundInert } from './popup-dialog.js'

const Props = Schema.Struct({ open: Schema.Boolean, accept: Schema.Boolean })
const Message = UiSchema.TaggedEnum({ Requested: { open: Schema.Boolean } })
const Consumer = Html.component({
  name: 'FluidDialogConsumer',
  props: Props,
  model: Schema.Struct({ requested: Schema.NullOr(Schema.Boolean) }),
  message: Message,
}).make({
  init: () => ({ requested: null }),
  update: { Requested: ($, { open }) => $.evolve({ requested: open }) },
  view: (h, model) =>
    h.div.children(
      Dialog(h, {
        key: 'settings',
        props: { open: h.props.accept ? (model.requested ?? h.props.open) : h.props.open },
        title: 'Settings',
        description: 'Your preferences',
        trigger: 'Open settings',
        size: 'lg',
        density: 'compact',
        shape: 'sharp',
        reducedMotion: 'always',
        onEmit: {
          RequestedOpen: () => Message.Requested({ open: true }),
          RequestedClose: () => Message.Requested({ open: false }),
          Settled: () => undefined,
        },
        content: (dialog) => dialog.initialFocus(h.input).attr('aria-label', 'Name'),
      }),
      h.output.children(String(model.requested)),
    ),
})

for (const accept of [false, true]) {
  test(`controlled dialog ${accept ? 'accepts' : 'refuses'} open requests`, () =>
    Effect.runPromise(
      Effect.gen(function* () {
        const play = yield* HtmlPlay.make(Consumer, { open: false, accept })
        const trigger = HtmlLocator.role('button', { name: 'Open settings' })
        yield* play.click(trigger)
        yield* play.expect(Locator.tag('output')).toHaveText('true')
        yield* play.expect(trigger).toHaveAttribute('aria-expanded', String(accept))
        if (accept) {
          yield* play.expect(HtmlLocator.role('dialog', { name: 'Settings' })).toExist()
          yield* play.click(HtmlLocator.role('button', { name: 'Close' }))
          yield* play.expect(trigger).toHaveAttribute('aria-expanded', 'false')
          yield* play.expect(Locator.tag('output')).toHaveText('false')
        }
      }).pipe(Effect.scoped, Effect.provide(TestHost.layer())),
    ))
}

test('refused close requests keep the popup present', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Consumer, { open: true, accept: false })
      yield* play.click(HtmlLocator.role('button', { name: 'Close' }))
      yield* play.expect(Locator.tag('output')).toHaveText('false')
      yield* play.expect(HtmlLocator.role('dialog', { name: 'Settings' })).toExist()
    }).pipe(Effect.scoped, Effect.provide(TestHost.layer())),
  ))

test('a consumer scene can acknowledge the shared background mount through the public entry', () =>
  Effect.runSync(
    Effect.scoped(
      Effect.gen(function* () {
        const scene = yield* HtmlScene.make(Consumer, { open: false, accept: true })
        scene
          .childEmit(NativeDialog, 'settings', DialogEvents.RequestedOpen({ triggerId: null }))
          .expectMount(MakeModalBackgroundInert({}))
          .expect(HtmlLocator.role('dialog', { name: 'Settings' }))
          .toExist()
        scene.childEmit(
          NativeDialog,
          'settings',
          DialogEvents.RequestedClose({ reason: 'escape-key' }),
        )
        scene.expect(Locator.tag('output')).toHaveText('false')
      }),
    ),
  ))

test('SSR preserves dialog labels, described-by, focus target and actual Fluid size tokens', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(Consumer, { open: true, accept: false })
      const title = /<h2[^>]*id="([^"]+)"/.exec(html)?.[1]
      const description = /<p[^>]*id="([^"]+)"/.exec(html)?.[1]
      expect(title).toBeDefined()
      expect(description).toBeDefined()
      expect(html).toContain(`aria-labelledby="${title}"`)
      expect(html).toContain(`aria-describedby="${description}"`)
      expect(html).toContain('max-w-[480px]')
      expect(html).toContain('rounded-[1px]')
      expect(html).toContain('transition-none')
      expect(html).toMatch(/<input[^>]*autofocus/)
    }),
  ))
