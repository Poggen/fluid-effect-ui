import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import {
  ThinkingSteps,
  ThinkingStepDetails,
  ThinkingStepSource,
  ThinkingStepSources,
} from '@effect-ui-visuals/fluid/thinking-steps'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const Message = UiSchema.TaggedEnum({
  Toggled: { open: Schema.Boolean },
  DetailsToggled: { open: Schema.Boolean },
})

export const ReasoningDemos = Html.component({
  name: 'Showcase.ReasoningDemos',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Struct({ open: Schema.Boolean, details: Schema.Boolean }),
  message: Message,
}).make({
  init: () => ({ open: false, details: true }),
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
        running: true,
        shape: h.props.appearance.shape,
        size: h.props.appearance.size,
        onToggled: (open) => Message.Toggled({ open }),
        children: [
          h.p.children('Read the component API and checked the browser interactions.'),
          ThinkingStepSources(h, {
            children: [
              ThinkingStepSource(h, { children: ['Registry'] }),
              ThinkingStepSource(h, { children: ['Browser tests'] }),
            ],
          }),
        ],
      }),
      ThinkingStepDetails(h, {
        key: 'reasoning-details',
        open: details,
        label: 'Details',
        details: ['Loaded the original component.', 'Verified the keyboard interaction.'],
        shape: h.props.appearance.shape,
        size: h.props.appearance.size,
        onToggled: (open) => Message.DetailsToggled({ open }),
      }),
    ),
})
