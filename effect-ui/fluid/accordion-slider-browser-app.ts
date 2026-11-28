import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Accordion } from './accordion.js'
import { Slider } from './slider.js'
import { CheckboxGroup } from './checkbox-group.js'
const Message = UiSchema.TaggedEnum({
  Moved: { value: Schema.Union([Schema.Number, Schema.Array(Schema.Number)]) },
  Toggled: { value: Schema.Array(Schema.String) },
  Checked: { value: Schema.Array(Schema.String) },
  Present: {},
})
export const Consumer = Html.component({
  name: 'FluidAccordionSliderConsumer',
  model: Schema.Struct({
    value: Schema.Union([Schema.Number, Schema.Array(Schema.Number)]),
    open: Schema.Array(Schema.String),
    checked: Schema.Array(Schema.String),
    compact: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: () => ({ value: 40, open: ['one'], checked: [], compact: false }),
  update: {
    Moved: ($, { value }) => $.evolve({ value }),
    Toggled: ($, { value }) => $.evolve({ open: value }),
    Checked: ($, { value }) => $.evolve({ checked: value }),
    Present: ($) => $.evolve({ compact: !$.model.compact }),
  },
  view: (h, model) =>
    h.div.children(
      h.button
        .id('presentation')
        .on('click', () => Message.Present())
        .children('Presentation'),
      Slider(h, {
        key: 'volume',
        label: 'Volume',
        value: model.value,
        variant: model.compact ? 'compact' : 'comfortable',
        onMoved: (value) => Message.Moved({ value }),
      }),
      Accordion(h, {
        key: 'faq',
        value: model.open,
        items: [
          {
            value: 'one',
            label: 'Question',
            content: h.input.attr('aria-label', 'Retained input'),
          },
        ],
        onToggled: (value) => Message.Toggled({ value }),
      }),
      CheckboxGroup(h, {
        key: 'checks',
        id: 'checks',
        label: 'Options',
        value: model.checked,
        items: [{ value: 'a', label: 'Alpha' }],
        onChangeRequested: (value) => Message.Checked({ value }),
      }),
    ),
})
