/* @license Adapted from Fluid Functionalism 1f716642. MIT, copyright 2026 Micka Touillaud. See ../../fluid/NOTICE. */
import { Component, Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Tabs } from '@effect-ui-visuals/fluid/tabs'
import { Effect, Queue, Random, Schema, Stream } from 'effect'
import { shapeMap } from '../../fluid/lib/shape'
import { Appearance } from './preferences'
import { appScreen, landingPage, revealIcon } from './system-reveal-tidepool'

const Intensity = Schema.Literals(['Default', 'Subtle'])
const Preset = Schema.Literals(['Landing', 'Product'])
const ProductClass = Schema.Literals(['reveal-product', 'reveal-product-subtle'])
const specs = {
  'reveal-landing': ['spring.slow', '12px', '0.94', '0.1s', '12–120px'],
  'reveal-landing-subtle': ['spring.slow', '8px', '0.98', '0.06s', '8–60px'],
  'reveal-product': ['spring.moderate', 'None', 'None', '0.06s', 'None'],
  'reveal-product-subtle': ['spring.moderate', 'None', 'None', '0.04s', 'None'],
} as const
const labels = ['Class', 'Spring', 'Rise', 'Scale', 'Step', 'Scroll']
const Message = UiSchema.TaggedEnum({
  Entered: {},
  Selected: { intensity: Intensity },
  Replayed: {},
})

const ObserveReveal = Mount.makeStream(
  'Showcase.Reveal/Viewport',
  { args: {} },
  (viewport: HTMLElement) => {
    const window = viewport.ownerDocument.defaultView
    if (!window) return Stream.empty
    return Stream.callback<typeof Message.Type>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const observer = new window.IntersectionObserver(
            ([entry]) => {
              if ((entry?.intersectionRatio ?? 0) >= 0.5)
                Queue.offerUnsafe(queue, Message.Entered())
            },
            { threshold: 0.5 },
          )
          observer.observe(viewport)
          return observer
        }),
        (observer) => Effect.sync(() => observer.disconnect()),
      ),
    ).pipe(Stream.take(1))
  },
)

const ResetViewport = Mount.make('Showcase.Reveal/Reset', { args: {} }, (preview: HTMLElement) =>
  Effect.sync(() => {
    const viewport = preview.parentElement
    if (viewport?.hasAttribute('data-reveal-viewport')) viewport.scrollTop = 0
    return Component.noop
  }),
)

const Block = Schema.Literals(['sidebar', 'Open', 'First reply', 'Waiting', 'threads'])
const InboxMessage = UiSchema.TaggedEnum({ Loaded: { block: Block } })
const timings = [
  ['sidebar', 150, 450],
  ['Open', 400, 1300],
  ['First reply', 400, 1300],
  ['Waiting', 400, 1300],
  ['threads', 700, 1600],
] as const
const LoadInbox = Mount.makeStream('Showcase.Reveal/Inbox', { args: {} }, () =>
  Stream.mergeAll(
    timings.map(([block, min, max]) =>
      Stream.fromEffect(
        Random.nextIntBetween(min, max).pipe(
          Effect.flatMap((delay) => Effect.sleep(delay)),
          Effect.as(InboxMessage.Loaded({ block })),
        ),
      ),
    ),
    { concurrency: timings.length },
  ),
)

const ProductInbox = Html.component({
  name: 'Showcase.RevealInbox',
  props: Schema.Struct({ appearance: Appearance, className: ProductClass }),
  model: Schema.Array(Block),
  message: InboxMessage,
  restore: false,
}).make({
  init: () => [],
  update: {
    Loaded: ($, { block }) => $.set([...$.model, block]),
  },
  view: (h, ready) =>
    h.div
      .class('h-full')
      .attr('data-reveal-inbox', '')
      .attr('aria-busy', ready.length !== timings.length ? 'true' : 'false')
      .onMount(LoadInbox({}))
      .children(appScreen(h, h.props.appearance, h.props.className, ready)),
})

export const RevealSpecimen = Html.component({
  name: 'Showcase.RevealSpecimen',
  props: Schema.Struct({ appearance: Appearance, preset: Preset }),
  model: Schema.Struct({ intensity: Intensity, seen: Schema.Boolean, run: Schema.Natural }),
  message: Message,
  restore: false,
}).make({
  init: () => ({ intensity: 'Default', seen: false, run: 0 }),
  update: {
    Entered: ($) => $.evolve({ seen: true }),
    Selected: ($, { intensity }) =>
      intensity === $.model.intensity ? $.model : $.evolve({ intensity, run: $.model.run + 1 }),
    Replayed: ($) => $.evolve({ run: $.model.run + 1 }),
  },
  view: (h, { intensity, seen, run }) => {
    const { appearance, preset } = h.props
    const subtle = intensity === 'Subtle'
    const productClass = subtle ? 'reveal-product-subtle' : 'reveal-product'
    const landingClass = subtle ? 'reveal-landing-subtle' : 'reveal-landing'
    const className = preset === 'Landing' ? landingClass : productClass
    const values = ['.' + className, ...specs[className]]
    const key = className + '-' + run
    return h.div
      .class(
        'not-typeset w-full min-w-0 overflow-clip border border-border/60 ' +
          shapeMap[appearance.shape].container,
      )
      .attr('data-reveal-specimen', preset)
      .children(
        h.div.class('flex w-full items-center gap-3 border-b border-border/60 px-3 py-3').children(
          Tabs(h, {
            key: 'intensity',
            value: intensity,
            items: Intensity.literals.map((label) => ({ label, value: label })),
            ariaLabel: preset + ' intensity',
            onSelected: (value) =>
              Message.Selected({ intensity: value === 'Subtle' ? 'Subtle' : 'Default' }),
            shape: appearance.shape,
            size: appearance.size,
          }),
          Button(h, {
            className: 'ml-auto',
            ariaLabel: 'Replay ' + preset.toLowerCase() + ' reveal',
            shape: appearance.shape,
            buttonSize: appearance.size,
            leadingIcon: revealIcon(h, 'replay'),
            children: ['Replay'],
            onPress: Message.Replayed(),
          }),
        ),
        h.div
          .attrs({
            role: 'region',
            'aria-label': preset + ' preview',
            'data-reveal-viewport': preset,
            tabindex: '0',
          })
          .class(
            'w-full overflow-y-auto bg-background outline-none [overflow-anchor:none] ' +
              (preset === 'Landing' ? 'h-[560px]' : 'h-[500px]'),
          )
          .onMount(ObserveReveal({}))
          .children(
            seen &&
              h.div
                .key(key)
                .class('h-full')
                .onMount(ResetViewport({}))
                .children(
                  preset === 'Landing'
                    ? landingPage(h, appearance, landingClass)
                    : ProductInbox(h, {
                        key: 'inbox',
                        props: { appearance, className: productClass },
                      }),
                ),
          ),
        h.dl
          .class('flex flex-wrap gap-x-10 gap-y-3 border-t border-border/60 px-4 py-4 sm:px-6')
          .children(
            labels.map((label, index) =>
              h.div
                .key(label)
                .class('flex flex-col gap-0.5')
                .children(
                  h.dt.class('text-site-caption text-muted-foreground').children(label),
                  h.dd
                    .class('font-mono text-site-caption whitespace-nowrap text-foreground')
                    .children(values[index]),
                ),
            ),
          ),
      )
  },
})
