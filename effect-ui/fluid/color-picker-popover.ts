/* @license Derived from Fluid Functionalism 200b4534. MIT. See NOTICE. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Popover, PopoverDismissReason } from '@effect/ui-kit'
import { Schema } from 'effect'
import { ColorPicker } from './color-picker.js'
import { ColorPickerProps, ColorPickerFormat } from './color-picker-props.js'
import { parseColor } from './color-picker-math.js'
import { shapeMap } from './lib/shape.js'
import { sizeMap } from './lib/size.js'
import { cn } from './lib/utils.js'

export const ColorPickerPopoverProps = Schema.Struct({
  ...ColorPickerProps.fields,
  open: Schema.Boolean,
  triggerLabel: Schema.optionalKey(Schema.String),
  triggerAriaLabel: Schema.optionalKey(Schema.String),
  triggerClassName: Schema.optionalKey(Schema.String),
  triggerShowValue: Schema.optionalKey(Schema.Boolean),
  triggerShowRemove: Schema.optionalKey(Schema.Boolean),
})
export type ColorPickerPopoverProps = typeof ColorPickerPopoverProps.Type
export const ColorPickerPopoverEvents = UiSchema.TaggedEnum({
  ChangeRequested: { value: Schema.String, hex: Schema.String },
  Committed: { value: Schema.String, hex: Schema.String },
  FormatChangeRequested: { format: ColorPickerFormat },
  OpenChangeRequested: { open: Schema.Boolean, reason: PopoverDismissReason },
  RemoveRequested: {},
})
const Message = ColorPickerPopoverEvents

/** Color and visibility remain parent-owned; the native popup owns positioning and focus. */
export const ColorPickerPopover = Html.component({
  name: 'FluidColorPickerPopover',
  props: ColorPickerPopoverProps,
  slots: ['footer'],
  model: Schema.Struct({}),
  message: Message,
  events: ColorPickerPopoverEvents,
}).make({
  init: () => ({}),
  update: {
    ChangeRequested: ($, value) =>
      $.props.disabled ? $.model : $.emit(ColorPickerPopoverEvents.ChangeRequested(value)),
    Committed: ($, value) =>
      $.props.disabled ? $.model : $.emit(ColorPickerPopoverEvents.Committed(value)),
    FormatChangeRequested: ($, value) =>
      $.props.disabled ? $.model : $.emit(ColorPickerPopoverEvents.FormatChangeRequested(value)),
    OpenChangeRequested: ($, value) =>
      $.props.disabled ? $.model : $.emit(ColorPickerPopoverEvents.OpenChangeRequested(value)),
    RemoveRequested: ($) =>
      $.props.disabled ? $.model : $.emit(ColorPickerPopoverEvents.RemoveRequested()),
  },
  view: (h) => {
    const size = sizeMap[h.props.size ?? 'default']
    const shape = shapeMap[h.props.shape ?? 'rounded']
    const color = parseColor(h.props.value)
    const hex =
      color === null
        ? h.props.value
        : `#${[color.r, color.g, color.b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`.toUpperCase()
    const segment = cn(
      'inline-flex items-center gap-2 px-2 h-full outline-none hover:bg-foreground/8 focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)] disabled:opacity-50',
      shape.item,
      size.text,
    )
    const motion = h.props.reducedMotion
    const popupClass = cn(
      'outline-none',
      motion !== 'always' && [
        'origin-top-left data-[side=top]:origin-bottom-left [--picker-enter:-4px] data-[side=top]:[--picker-enter:4px]',
        'transition-[opacity,translate,scale] duration-80 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:duration-60',
        'data-starting-style:opacity-0 data-ending-style:opacity-0 data-starting-style:scale-y-[0.96] data-ending-style:scale-y-[0.96]',
        'data-starting-style:translate-y-(--picker-enter) data-ending-style:translate-y-(--picker-enter) data-instant:transition-none',
        motion !== 'never' && 'motion-reduce:transition-none',
      ],
    )
    return Popover(h, {
      key: 'popup',
      props: {
        open: h.props.open && h.props.disabled !== true,
        side: 'bottom',
        align: 'start',
        sideOffset: 6,
        positionMethod: 'fixed',
        modal: false,
      },
      onEmit: {
        RequestedOpen: ({ reason }) => Message.OpenChangeRequested({ open: true, reason }),
        RequestedClose: ({ reason }) => Message.OpenChangeRequested({ open: false, reason }),
        Settled: () => undefined,
      },
      view: (popover) =>
        h.div
          .class('inline-flex')
          .attrs({ 'data-slot': 'color-picker-popover' })
          .children(
            h.div
              .class(
                cn(
                  'relative inline-flex items-center border border-border bg-transparent p-0.5',
                  size.control,
                  shape.input,
                  h.props.triggerClassName,
                ),
              )
              .attrs({ 'data-slot': 'color-picker-trigger-field' })
              .children(
                popover
                  .trigger({
                    element: h.button
                      .attrs({
                        type: 'button',
                        id: `${h.props.id}-trigger`,
                        'aria-label':
                          h.props.triggerAriaLabel ?? h.props.triggerLabel ?? 'Choose color',
                        'data-slot': 'color-picker-trigger',
                      })
                      .disabled(h.props.disabled === true)
                      .class(segment),
                  })
                  .children(
                    h.props.triggerLabel &&
                      h.span.class('text-muted-foreground').children(h.props.triggerLabel),
                    h.span
                      .attr('aria-hidden', 'true')
                      .class('size-5 rounded-[3px] border border-foreground/10')
                      .style({ background: h.props.value }),
                    h.props.triggerShowValue !== false &&
                      h.span.class('tabular-nums').children(hex.replace(/^#/, '')),
                  ),
                h.props.triggerShowRemove &&
                  h.button
                    .attrs({
                      type: 'button',
                      'aria-label': `Remove ${h.props.triggerLabel ?? 'color'}`,
                      'data-slot': 'color-picker-remove',
                    })
                    .disabled(h.props.disabled === true)
                    .class(segment)
                    .on('click', Message.RemoveRequested())
                    .children(
                      h.svg
                        .attrs({
                          width: '16',
                          height: '16',
                          viewBox: '0 0 24 24',
                          fill: 'none',
                          stroke: 'currentColor',
                          'stroke-width': '1.5',
                          'aria-hidden': 'true',
                        })
                        .children(h.path.attr('d', 'm18 6-12 12M6 6l12 12')),
                    ),
              ),
            popover.portal(h.dialog)?.children(
              popover.positioner(h.div.class('z-50 max-w-[calc(100vw-16px)]')).children(
                popover.popup(h.div.class(popupClass)).children(
                  popover.title(h.h2.class('sr-only')).children(h.props.label ?? 'Color picker'),
                  ColorPicker(h, {
                    key: 'picker',
                    props: h.props,
                    onEmit: {
                      ChangeRequested: Message.ChangeRequested,
                      Committed: Message.Committed,
                      FormatChangeRequested: Message.FormatChangeRequested,
                    },
                  }),
                  h.slots.footer,
                ),
              ),
            ),
          ),
    })
  },
})
