import { Html } from '@effect/ui/html'
import { UiSchema } from '@effect/ui'
import { Schema } from 'effect'
import { ColorPicker } from './color-picker.js'
import { ColorPickerPopover } from './color-picker-popover.js'
const Message = UiSchema.TaggedEnum({
  Changed: { value: Schema.String },
  Committed: { value: Schema.String },
  Open: { open: Schema.Boolean },
  Reject: {},
  Disabled: {},
  External: {},
})
const swatches = [
  '#FFF',
  'rgb(255, 255, 255)',
  { color: 'tomato', label: 'Warm tomato' },
  'rebeccapurple',
  { color: 'rgba(12, 34, 56, 0.25)', label: 'Quarter ink' },
  'not-a-color',
  '#ff6347',
  'transparent',
]
export const ColorSwatchBrowserApp = Html.component({
  name: 'ColorSwatchBrowserApp',
  model: Schema.Struct({
    value: Schema.String,
    commits: Schema.Int,
    changes: Schema.Int,
    open: Schema.Boolean,
    reject: Schema.Boolean,
    disabled: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: () => ({
    value: '#ff6347',
    commits: 0,
    changes: 0,
    open: false,
    reject: false,
    disabled: false,
  }),
  update: {
    Changed: ($, { value }) =>
      $.evolve({ changes: $.model.changes + 1, ...($.model.reject ? {} : { value }) }),
    Committed: ($) => $.evolve({ commits: $.model.commits + 1 }),
    Open: ($, { open }) => $.evolve({ open }),
    Reject: ($) => $.evolve({ reject: !$.model.reject }),
    Disabled: ($) => $.evolve({ disabled: !$.model.disabled }),
    External: ($) => $.evolve({ value: 'rgb(255, 255, 255)' }),
  },
  view: (h, model) => {
    const onEmit = {
      ChangeRequested: Message.Changed,
      Committed: Message.Committed,
      FormatChangeRequested: () => undefined,
    }
    return h.main.class('p-8 grid gap-4').children(
      h.h1.children('Shared swatches parity'),
      h.output.id('state').children(JSON.stringify(model)),
      h.div
        .class('flex gap-4')
        .children(
          h.button.on('click', Message.Reject()).children('Reject'),
          h.button.on('click', Message.Disabled()).children('Disable'),
          h.button.on('click', Message.External()).children('External white'),
        ),
      h.div.class('flex flex-wrap items-start gap-6').children(
        (['hex', 'rgb', 'hsl', 'oklch'] as const).map((format) =>
          ColorPicker(h, {
            key: format,
            props: {
              id: `picker-${format}`,
              label: `${format} picker`,
              value: model.value,
              format,
              swatches,
              disabled: model.disabled,
              hideEyedropper: true,
            },
            onEmit,
          }),
        ),
      ),
      ColorPickerPopover(h, {
        key: 'popover',
        props: {
          id: 'swatch-popover',
          value: model.value,
          format: 'rgb',
          open: model.open,
          swatches,
          triggerLabel: 'Swatch popup',
          hideEyedropper: true,
        },
        onEmit: { ...onEmit, OpenChangeRequested: Message.Open, RemoveRequested: () => undefined },
      }),
    )
  },
})
