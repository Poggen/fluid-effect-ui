/* @license Derived from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { CarouselDots, ObserveCarouselSlide } from '@effect-ui-visuals/fluid/carousel-dots'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const slides = ['Inbox', 'Drafts', 'Sent', 'Archive'] as const
const labels = slides.map((slide) => 'Show ' + slide)
const Message = UiSchema.TaggedEnum({
  Changed: { index: Schema.Natural, automatic: Schema.Boolean },
  Hovered: { paused: Schema.Boolean },
})

const SlideShow = Html.component({
  name: 'Showcase.CarouselSpecimen',
  props: Schema.Struct({
    appearance: Appearance,
    autoplay: Schema.Boolean,
    gallery: Schema.optionalKey(Schema.Boolean),
  }),
  model: Schema.Struct({
    index: Schema.Natural,
    previous: Schema.Natural,
    direction: Schema.Literals([-1, 1]),
    paused: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: () => ({ index: 0, previous: 0, direction: 1, paused: false }),
  update: {
    Changed: ($, { index, automatic }) =>
      $.evolve({
        index,
        previous: $.model.index,
        direction: automatic || index > $.model.index ? 1 : -1,
      }),
    Hovered: ($, { paused }) => $.evolve({ paused }),
  },
  view: (h, { index, previous, direction, paused }) => {
    const { shape } = h.props.appearance
    const { autoplay, gallery } = h.props
    const rounding =
      shape === 'sharp' ? 'rounded-[1px]' : shape === 'pill' ? 'rounded-3xl' : 'rounded-xl'
    return h.div.class('flex flex-col items-center gap-3').children(
      h.div
        .class(
          'relative grid place-items-center overflow-hidden border border-border/60 bg-background text-site-body text-foreground ' +
            (gallery ? 'h-16 w-48 max-w-full rounded-xl' : 'size-40 ' + rounding),
        )
        .on('pointerenter', ({ pointerType }) =>
          autoplay && pointerType !== 'touch' ? Message.Hovered({ paused: true }) : undefined,
        )
        .on('pointerleave', ({ pointerType }) =>
          autoplay && pointerType !== 'touch' ? Message.Hovered({ paused: false }) : undefined,
        )
        .onMount(ObserveCarouselSlide({ index, direction }))
        .children(
          h.span
            .class('col-start-1 row-start-1')
            .attr('data-slide-current', '')
            .children(slides[index]),
          h.span
            .class('pointer-events-none col-start-1 row-start-1 opacity-0')
            .attrs({ 'data-slide-previous': '', 'aria-hidden': 'true' })
            .children(slides[previous]),
        ),
      CarouselDots(h, {
        key: 'controls',
        props: {
          id: autoplay ? 'carousel-autoplay' : 'carousel-controls',
          label: autoplay ? 'Autoplay slides' : 'Controlled slides',
          count: slides.length,
          labels,
          value: index,
          shape,
          autoplay: autoplay ? { duration: gallery ? 2400 : 3000, paused } : false,
        },
        onEmit: {
          ChangeRequested: ({ index, reason }) =>
            Message.Changed({ index, automatic: reason === 'autoplay' }),
        },
      }),
    )
  },
})

export const CarouselDemos = Html.component({
  name: 'Showcase.CarouselDemos',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.optionalKey(Schema.String) }),
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) =>
    h.div.class('space-y-6').children(
      (h.props.variant === undefined || h.props.variant === 'static') &&
        SlideShow(h, {
          key: 'static',
          props: { appearance: h.props.appearance, autoplay: false },
        }),
      (h.props.variant === undefined || h.props.variant === 'autoplay') &&
        SlideShow(h, {
          key: 'autoplay',
          props: { appearance: h.props.appearance, autoplay: true },
        }),
      h.props.variant === 'gallery' &&
        SlideShow(h, {
          key: 'gallery',
          props: { appearance: h.props.appearance, autoplay: true, gallery: true },
        }),
    ),
})
