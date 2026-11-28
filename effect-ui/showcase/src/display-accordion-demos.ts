import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Accordion } from '@effect-ui-visuals/fluid/accordion'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const Message = UiSchema.TaggedEnum({ Changed: { value: Schema.Array(Schema.String) } })
const Example = Html.component({
  name: 'Showcase.AccordionExample',
  props: Schema.Struct({
    appearance: Appearance,
    kind: Schema.Literals(['standalone', 'single', 'multiple', 'row-highlight']),
  }),
  model: Schema.Array(Schema.String),
  message: Message,
}).make({
  init: ({ props }) => (props.kind === 'row-highlight' ? ['first'] : []),
  update: { Changed: ($, { value }) => $.set(value) },
  view: (h, value) =>
    Accordion(h, {
      key: 'sections',
      value,
      ...h.props.appearance,
      multiple: h.props.kind === 'multiple',
      highlight: h.props.kind === 'row-highlight' ? 'trigger' : 'item',
      keepMounted: true,
      onToggled: (value) => Message.Changed({ value }),
      items:
        h.props.kind === 'standalone'
          ? [
              {
                value: 'shipping',
                label: 'How does shipping work?',
                content: 'Orders are shipped in two business days.',
              },
            ]
          : h.props.kind === 'row-highlight'
            ? [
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
              ]
            : [
                {
                  value: 'first',
                  label: 'First Section',
                  content: 'This is the content of the first section.',
                },
                {
                  value: 'second',
                  label: 'Second Section',
                  content: 'This is the content of the second section.',
                },
                {
                  value: 'third',
                  label: 'Third Section',
                  content: 'This is the content of the third section.',
                },
              ],
    }),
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
        ] as const
      )
        .filter(({ kind }) => h.props.variant === undefined || h.props.variant === kind)
        .map(({ kind, title }) =>
          h.section.attr('data-specimen', kind).children(
            h.h2
              .attr('aria-hidden', h.props.variant === undefined ? undefined : 'true')
              .class((h.props.variant === undefined ? '' : 'sr-only ') + 'mb-4 text-sm font-medium')
              .children(title),
            Example(h, { key: kind, props: { kind, appearance: h.props.appearance } }),
          ),
        ),
    ),
})
