import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Accordion } from '@effect-ui-visuals/fluid/accordion'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const Message = UiSchema.TaggedEnum({ Changed: { value: Schema.Array(Schema.String) } })
const kinds = ['standalone', 'single', 'multiple', 'row-highlight', 'gallery'] as const
const items = {
  gallery: [
    {
      value: 'first',
      label: 'What is Fluid Functionalism?',
      content:
        'A design philosophy where every animation serves a functional purpose — motion is information, not decoration.',
    },
    {
      value: 'second',
      label: 'How does fluid hover work?',
      content:
        'The closest item to your cursor is highlighted before you click, reducing targeting errors.',
    },
    {
      value: 'third',
      label: 'Why spring physics?',
      content:
        'Springs respond naturally to interruption — if a user reverses mid-transition, the animation adapts.',
    },
    {
      value: 'fourth',
      label: 'Is it compatible with shadcn/ui?',
      content: 'Yes. Your existing theme, radius tokens, and setup apply automatically.',
    },
    {
      value: 'fifth',
      label: 'How do I install a component?',
      content: 'One CLI command — dependencies and shared utilities resolve themselves.',
    },
  ],
  standalone: [
    {
      value: 'first',
      label: 'What is this component?',
      content: 'A collapsible accordion with animated expand/collapse and spring-animated chevron.',
    },
  ],
  single: [
    {
      value: 'first',
      label: 'Getting Started',
      content:
        'Install the component and import it into your project. The accordion supports both single and multiple expand modes.',
    },
    {
      value: 'second',
      label: 'Styling',
      content:
        'The component integrates with the shape system for rounded, pill or sharp border-radius variants. All animations use spring physics.',
    },
    {
      value: 'third',
      label: 'Accessibility',
      content:
        'The accordion supports WAI-ARIA attributes, keyboard navigation, and focus management.',
    },
    {
      value: 'fourth',
      label: 'Animation',
      content:
        'Smooth height transitions and spring-animated chevron rotation. The fluid hover background tracks your cursor.',
    },
  ],
  multiple: [
    {
      value: 'first',
      label: 'First Section',
      content: 'Multiple items can be expanded at the same time.',
    },
    {
      value: 'second',
      label: 'Second Section',
      content: 'Click any trigger to expand or collapse independently.',
    },
    {
      value: 'third',
      label: 'Third Section',
      content: 'Each item operates independently in multiple mode.',
    },
  ],
  'row-highlight': [
    {
      value: 'first',
      label: 'Expanded, but not tinted',
      content: 'The panel reads as part of the page rather than a filled block.',
    },
    {
      value: 'second',
      label: 'Hover any row',
      content: 'The fill follows your cursor instead of marking a state.',
    },
    {
      value: 'third',
      label: 'Compare with the sections above',
      content: 'Those hold a block across the row and its panel while open.',
    },
  ],
} satisfies Record<
  (typeof kinds)[number],
  readonly { value: string; label: string; content: string }[]
>

const Example = Html.component({
  name: 'Showcase.AccordionExample',
  props: Schema.Struct({
    appearance: Appearance,
    kind: Schema.Literals(kinds),
  }),
  model: Schema.Array(Schema.String),
  message: Message,
}).make({
  init: ({ props }) => (props.kind === 'multiple' ? ['first', 'third'] : ['first']),
  update: { Changed: ($, { value }) => $.set(value) },
  view: (h, value) => {
    const { kind, appearance } = h.props
    const group = Accordion(h, {
      key: 'sections',
      value,
      ...appearance,
      multiple: kind === 'multiple',
      highlight: kind === 'row-highlight' ? 'trigger' : 'item',
      keepMounted: true,
      onToggled: (value) => Message.Changed({ value }),
      items: items[kind],
    })
    return kind === 'standalone'
      ? h.div.class('flex min-h-[120px] items-center').children(group)
      : group
  },
})
export const AccordionDemos = Html.component({
  name: 'Showcase.AccordionDemos',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.optionalKey(Schema.String) }),
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) =>
    h.div.class('space-y-9').children(
      (
        [
          { kind: 'standalone', title: 'Standalone' },
          { kind: 'single', title: 'Single Expand' },
          { kind: 'multiple', title: 'Multi Expand' },
          { kind: 'row-highlight', title: 'Row highlight' },
          { kind: 'gallery', title: '' },
        ] as const
      )
        .filter(({ kind }) =>
          h.props.variant === undefined ? kind !== 'gallery' : h.props.variant === kind,
        )
        .map(({ kind, title }) =>
          h.section
            .attr('data-specimen', kind)
            .children(
              h.props.variant === undefined &&
                h.h2.class('mb-4 text-sm font-medium').children(title),
              Example(h, { key: kind, props: { kind, appearance: h.props.appearance } }),
            ),
        ),
    ),
})
