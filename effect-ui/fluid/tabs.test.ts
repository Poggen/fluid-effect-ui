import { expect, test } from 'bun:test'
import { UiSchema } from '@effect/ui'
import { Html, HtmlServer } from '@effect/ui/html'
import { Locator, TestHost } from '@effect/ui/testing'
import { HtmlPlay } from '@effect/ui/html/testing'
import { Effect, Layer, Schema } from 'effect'
import { Tabs } from './tabs.js'

const Props = Schema.Struct({ value: Schema.String, disabled: Schema.Boolean })
const Message = UiSchema.TaggedEnum({ Requested: { value: Schema.String } })
const Consumer = Html.component({
  name: 'FluidTabsConsumer',
  props: Props,
  model: Schema.Struct({ requested: Schema.String }),
  message: Message,
}).make({
  init: () => ({ requested: '' }),
  update: { Requested: ($, { value }) => $.evolve({ requested: value }) },
  view: (h, model) =>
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
        onSelected: (value) => Message.Requested({ value }),
        ariaLabel: 'Settings',
        size: 'compact',
        shape: 'pill',
        orientation: 'vertical',
        direction: 'rtl',
      }),
      h.output.children(model.requested),
    ),
})
const tab = (label: string) =>
  Locator.inside(Locator.attr('role', 'tablist'), Locator.attr('aria-label', label))

// The styled wrapper must preserve native controlled ownership and panel linkage.
test('selection requests wait for parent acceptance; disabled tabs never request', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Consumer, { value: 'general', disabled: false })
      yield* play.click(tab('Billing'))
      yield* play.expect(Locator.tag('output')).toHaveText('billing')
      yield* play.expect(Locator.attr('role', 'tabpanel')).toHaveText('General panel')
      yield* Effect.sync(() => play.root.setProps({ value: 'billing', disabled: true }))
      yield* play.click(tab('General'))
      yield* play.expect(Locator.tag('output')).toHaveText('general')
      yield* play.click(tab('Billing'))
      yield* play.expect(Locator.tag('output')).toHaveText('general')
      yield* play
        .expect(
          Locator.inside(Locator.attr('role', 'tablist'), Locator.attr('aria-disabled', 'true')),
        )
        .toHaveAttribute('aria-selected', 'true')
    }).pipe(Effect.scoped, Effect.provide(TestHost.layer())),
  ))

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
      expect(html).toContain('aria-controls=')
      expect(html).toContain('aria-labelledby=')
      expect(html).toContain('General panel')
      expect(html).not.toContain('Billing panel')
    }),
  ))

test('vertical arrow keys and Home/End move the roving tab stop without committing selection', () => {
  const focused: Array<unknown> = []
  const unsupported = () => {
    throw new Error('Unexpected host operation')
  }
  const host = Layer.succeed(Html.Host, {
    focus: (element) => {
      focused.push(element)
    },
    blur: unsupported,
    scrollIntoView: unsupported,
    measure: unsupported,
    select: unsupported,
    requestSubmit: unsupported,
    showPicker: unsupported,
  })
  return Effect.runPromise(
    Effect.gen(function* () {
      const play = yield* HtmlPlay.make(Consumer, { value: 'general', disabled: false })
      yield* play.focus(tab('General'))
      yield* play.keydown(tab('General'), 'ArrowDown')
      yield* play.expect(tab('Billing')).toHaveAttribute('tabindex', '0')
      expect(focused.at(-1)).toBe(play.root.get(tab('Billing')))
      yield* play.expect(tab('General')).toHaveAttribute('aria-selected', 'true')
      yield* play.keydown(tab('Billing'), 'Home')
      yield* play.expect(tab('General')).toHaveAttribute('tabindex', '0')
      yield* play.keydown(tab('General'), 'End')
      yield* play.expect(tab('Billing')).toHaveAttribute('tabindex', '0')
      yield* play.keydown(tab('Billing'), 'ArrowDown')
      yield* play.expect(tab('General')).toHaveAttribute('tabindex', '0')
      yield* play.expect(Locator.tag('output')).toHaveText('')
    }).pipe(Effect.scoped, Effect.provide(Layer.merge(TestHost.layer(), host))),
  )
})
