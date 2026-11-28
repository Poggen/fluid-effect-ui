import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { ColorPicker, ColorPickerFormat } from '@effect-ui-visuals/fluid/color-picker'
import { ColorPickerPopover } from '@effect-ui-visuals/fluid/color-picker-popover'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const Message = UiSchema.TaggedEnum({
  Changed: { value: Schema.String, hex: Schema.String },
  Committed: { value: Schema.String, hex: Schema.String },
  FormatChanged: { format: ColorPickerFormat },
  OpenChanged: { open: Schema.Boolean },
  Removed: {},
  Added: {},
})
const swatches = [
  '#000000',
  '#FFFFFF',
  { color: 'tomato', label: 'Tomato' },
  '#F0F0F0',
  '#E5E5E5',
  '#D0D0D0',
  'rgba(0,0,0,0.5)',
]
export const ColorPickerExtraDemo = Html.component({
  name: 'Showcase.ColorPickerExtraDemo',
  props: Schema.Struct({
    appearance: Appearance,
    variant: Schema.Literals(['popover', 'with-swatches', 'removable-trigger']),
  }),
  model: Schema.Struct({
    value: Schema.String,
    format: ColorPickerFormat,
    open: Schema.Boolean,
    removed: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: () => ({ value: '#6B97FF', format: 'hex', open: false, removed: false }),
  update: {
    Changed: ($, { value }) => $.evolve({ value }),
    Committed: ($, { value }) => $.evolve({ value }),
    FormatChanged: ($, { format }) => $.evolve({ format }),
    OpenChanged: ($, { open }) => $.evolve({ open }),
    Removed: ($) => $.evolve({ removed: true, open: false }),
    Added: ($) => $.evolve({ removed: false, value: '#6B97FF' }),
  },
  view: (h, model) => {
    const props = {
      id: `color-picker-${h.props.variant}`,
      value: model.value,
      format: model.format,
      shape: h.props.appearance.shape,
      size: h.props.appearance.size,
    }
    const onEmit = {
      ChangeRequested: Message.Changed,
      Committed: Message.Committed,
      FormatChangeRequested: Message.FormatChanged,
    }
    return h.div.class('mx-auto grid w-fit max-w-full gap-2').children(
      h.props.variant === 'with-swatches'
        ? ColorPicker(h, {
            key: 'swatch-picker',
            props: { ...props, swatches },
            onEmit,
          })
        : model.removed
          ? h.button
              .attrs({ type: 'button', 'data-slot': 'color-picker-add' })
              .class(
                'text-sm text-muted-foreground border border-dashed border-border px-3 h-9 rounded-lg hover:text-foreground focus-visible:ring-1 outline-none',
              )
              .on('click', Message.Added())
              .children('+ Add fill')
          : ColorPickerPopover(h, {
              key: 'popover-picker',
              props: {
                ...props,
                open: model.open,
                triggerLabel: 'Fill',
                triggerShowRemove: h.props.variant === 'removable-trigger',
              },
              onEmit: {
                ...onEmit,
                OpenChangeRequested: Message.OpenChanged,
                RemoveRequested: () => Message.Removed(),
              },
            }),
    )
  },
})
