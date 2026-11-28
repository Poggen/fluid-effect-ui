import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { ColorPicker, ColorPickerFormat } from './color-picker.js'
const Message = UiSchema.TaggedEnum({
  Changed: { value: Schema.String, hex: Schema.String },
  Committed: { value: Schema.String, hex: Schema.String },
  Format: { format: ColorPickerFormat },
  Reject: {},
  Toggle: {},
  Disabled: {},
})
declare global {
  interface Window {
    colorPickerRenders: number
  }
}
export const ColorPickerBrowserApp = Html.component({
  name: 'ColorPickerBrowserApp',
  model: Schema.Struct({
    value: Schema.String,
    format: ColorPickerFormat,
    changes: Schema.Int,
    commits: Schema.Int,
    reject: Schema.Boolean,
    visible: Schema.Boolean,
    disabled: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: () => ({
    value: '#6b97ff',
    format: 'hex',
    changes: 0,
    commits: 0,
    reject: false,
    visible: true,
    disabled: false,
  }),
  update: {
    Changed: ($, { value }) =>
      $.evolve({ changes: $.model.changes + 1, ...($.model.reject ? {} : { value }) }),
    Committed: ($) => $.evolve({ commits: $.model.commits + 1 }),
    Format: ($, { format }) => ($.model.reject ? $.model : $.evolve({ format })),
    Reject: ($) => $.evolve({ reject: !$.model.reject }),
    Toggle: ($) => $.evolve({ visible: !$.model.visible }),
    Disabled: ($) => $.evolve({ disabled: !$.model.disabled }),
  },
  view: (h, model) => {
    if (typeof window !== 'undefined')
      window.colorPickerRenders = (window.colorPickerRenders ?? 0) + 1
    return h.main.class('p-8 flex flex-col items-start gap-4').children(
      h.h1.children('Native controlled ColorPicker'),
      h.div
        .class('flex gap-4')
        .children(
          h.button.on('click', Message.Reject()).children(model.reject ? 'Rejecting' : 'Accepting'),
          h.button
            .on('click', Message.Disabled())
            .children(model.disabled ? 'Disabled' : 'Enabled'),
          h.button.on('click', Message.Toggle()).children('Toggle'),
        ),
      h.output.id('state').children(JSON.stringify(model)),
      model.visible &&
        h.div
          .id('pickers')
          .class('flex gap-8 items-start')
          .children(
            ColorPicker(h, {
              key: 'picker',
              props: {
                id: 'picker',
                value: model.value,
                format: model.format,
                disabled: model.disabled,
                label: 'Brand color',
                swatches: ['#fff', { color: 'tomato', label: 'Tomato' }, '#0000'],
              },
              onEmit: {
                ChangeRequested: Message.Changed,
                Committed: Message.Committed,
                FormatChangeRequested: Message.Format,
              },
            }),
            ColorPicker(h, {
              key: 'variant',
              props: {
                id: 'variant',
                value: model.value,
                format: 'rgb',
                shape: 'sharp',
                size: 'compact',
                label: 'Compact sharp color',
                disabled: true,
              },
            }),
          ),
    )
  },
})
