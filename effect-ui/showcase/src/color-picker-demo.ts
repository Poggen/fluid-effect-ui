import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { ColorPicker, ColorPickerFormat } from '@effect-ui-visuals/fluid/color-picker'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const Message = UiSchema.TaggedEnum({
  Changed: { value: Schema.String, hex: Schema.String },
  Committed: { hex: Schema.String },
  FormatChanged: { format: ColorPickerFormat },
})

export const ColorPickerDemo = Html.component({
  name: 'Showcase.ColorPickerDemo',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.optionalKey(Schema.String) }),
  model: Schema.Struct({
    value: Schema.String,
    hex: Schema.String,
    format: ColorPickerFormat,
    committed: Schema.String,
  }),
  message: Message,
}).make({
  init: ({ props }) => ({
    value: '#6B97FF',
    hex: '#6B97FF',
    format: props.variant === 'oklch-format' ? 'oklch' : 'hex',
    committed: '#6B97FF',
  }),
  update: {
    Changed: ($, { value, hex }) => $.evolve({ value, hex }),
    Committed: ($, { hex }) => $.evolve({ committed: hex }),
    FormatChanged: ($, { format }) => $.evolve({ format }),
  },
  view: (h, { value, hex, format, committed }) =>
    h.div.class('mx-auto grid w-fit max-w-full gap-3').children(
      ColorPicker(h, {
        key: `accent-picker-${h.props.variant ?? 'default'}`,
        props: {
          id: `accent-picker-${h.props.variant ?? 'default'}`,
          value,
          format,
          shape: h.props.appearance.shape,
          size: h.props.appearance.size,
        },
        onEmit: {
          ChangeRequested: Message.Changed,
          Committed: ({ hex }) => Message.Committed({ hex }),
          FormatChangeRequested: Message.FormatChanged,
        },
      }),
      h.props.variant !== 'default' &&
        h.div
          .class('flex items-center justify-between text-sm text-muted-foreground')
          .children(
            h.span
              .class('flex items-center gap-2')
              .children(
                h.span
                  .attr('aria-hidden', 'true')
                  .class('size-3 rounded-full')
                  .style({ background: hex })
                  .children(),
                hex,
              ),
            h.output.attr('aria-label', 'Committed color').children(committed),
          ),
    ),
})
