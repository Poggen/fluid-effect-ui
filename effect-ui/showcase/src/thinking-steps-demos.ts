import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import {
  ThinkingSteps,
  ThinkingStepDetails,
  ThinkingStepSource,
  ThinkingStepSources,
  ThinkingStepImage,
} from '@effect-ui-visuals/fluid/thinking-steps'
import { Schema } from 'effect'
import { Appearance } from './preferences'
import mickaPortrait from './assets/micka.png'

const Message = UiSchema.TaggedEnum({
  Toggled: { open: Schema.Boolean },
  DetailsToggled: { open: Schema.Boolean },
})

export const ReasoningDemos = Html.component({
  name: 'Showcase.ReasoningDemos',
  props: Schema.Struct({
    appearance: Appearance,
    variant: Schema.optionalKey(Schema.Literals(['basic', 'images'])),
  }),
  model: Schema.Struct({ open: Schema.Boolean, details: Schema.Boolean }),
  message: Message,
}).make({
  init: () => ({ open: true, details: false }),
  update: {
    Toggled: ($, { open }) => $.evolve({ open }),
    DetailsToggled: ($, { open }) => $.evolve({ details: open }),
  },
  view: (h, { open, details }) =>
    h.div.class('grid gap-5').children(
      ThinkingSteps(h, {
        key: 'reasoning',
        open,
        label: 'Thinking',
        meta: '3 steps',
        shape: h.props.appearance.shape,
        size: h.props.appearance.size,
        onToggled: (open) => Message.Toggled({ open }),
        children: [
          h.p.children('Searched the web'),
          h.p.children('Read 3 sources'),
          ThinkingStepDetails(h, {
            key: 'reasoning-details',
            open: details,
            label: 'Explored 6 files',
            details: [
              'Read accordion.tsx',
              'Read icon-context.tsx',
              'Read badge.tsx',
              'Read use-fluid-hover.ts',
              'Read components.ts',
              'Read postbuild-registry.mjs',
            ],
            shape: h.props.appearance.shape,
            size: h.props.appearance.size,
            onToggled: (open) => Message.DetailsToggled({ open }),
          }),
          h.props.variant === 'images' &&
            ThinkingStepImage(h, {
              src: mickaPortrait,
              alt: 'Micka profile',
              caption: 'micka.design profile from x.com',
              shape: h.props.appearance.shape,
              size: h.props.appearance.size,
            }),
          ThinkingStepSources(h, {
            children: [
              ThinkingStepSource(h, { children: ['x.com'] }),
              ThinkingStepSource(h, { children: ['github.com'] }),
            ],
          }),
          h.p.children('Done'),
        ],
      }),
    ),
})
