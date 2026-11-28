import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { CarouselDots } from '@effect-ui-visuals/fluid/carousel-dots'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const Message = UiSchema.TaggedEnum({
  Changed: { index: Schema.Natural },
  Advanced: { index: Schema.Natural },
})

export const CarouselDemos = Html.component({
  name: 'Showcase.CarouselDemos',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Struct({ value: Schema.Natural, autoplay: Schema.Natural }),
  message: Message,
}).make({
  init: () => ({ value: 0, autoplay: 0 }),
  update: {
    Changed: ($, { index }) => $.evolve({ value: index }),
    Advanced: ($, { index }) => $.evolve({ autoplay: index }),
  },
  view: (h, { value, autoplay }) =>
    h.div.class('space-y-6').children(
      h.section.class('space-y-2').children(
        h.h2.class('text-sm font-medium').children('Controlled'),
        CarouselDots(h, {
          key: 'controls',
          props: {
            id: 'carousel-controls',
            label: 'Controlled slides',
            count: 5,
            value,
            shape: h.props.appearance.shape,
          },
          onEmit: { ChangeRequested: ({ index }) => Message.Changed({ index }) },
        }),
      ),
      h.section.class('space-y-2').children(
        h.h2.class('text-sm font-medium').children('Autoplay'),
        CarouselDots(h, {
          key: 'autoplay',
          props: {
            id: 'carousel-autoplay',
            label: 'Autoplay slides',
            count: 4,
            value: autoplay,
            autoplay: { duration: 2500 },
            shape: h.props.appearance.shape,
          },
          onEmit: { ChangeRequested: ({ index }) => Message.Advanced({ index }) },
        }),
      ),
    ),
})
