import { Subscription, UiSchema, View } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Tooltip as NativeTooltip } from '@effect/ui-kit'
import { Schema, Stream } from 'effect'
import type { ShapeVariant } from './lib/shape.js'
import { tooltipPanel, type TooltipParts } from './tooltip.js'

const Message = UiSchema.TaggedEnum({ Opened: {}, Closed: {} })

const TriggerTooltipOwner = Html.component({
  name: 'FluidTriggerTooltip',
  props: Schema.Struct({ disabled: Schema.Boolean }),
  model: Schema.Boolean,
  message: Message,
  restore: false,
}).make({
  init: () => false,
  update: {
    Opened: ($) => !$.props.disabled,
    Closed: () => false,
  },
  subscriptions: ({ props, model }) =>
    props.disabled && model
      ? [Subscription.make('disabled', [true], () => Stream.make(Message.Closed()))]
      : [],
  parts: (p, open) => {
    const shown = open && !p.props.disabled
    const escape = p.part(['button', 'a'], (builder) =>
      shown
        ? builder.on(
            'keydown',
            ({ key, composing }) => (key === 'Escape' && !composing ? Message.Closed() : undefined),
            { preventDefault: true },
          )
        : builder,
    )
    return p.child(NativeTooltip, {
      key: 'tooltip',
      props: { open: shown, disabled: p.props.disabled, sideOffset: 8 },
      onEmit: {
        RequestedOpen: () => Message.Opened(),
        RequestedClose: () => Message.Closed(),
      },
      parts: (parts) => ({
        ...parts,
        trigger: View.wrapPart(
          parts.trigger,
          <B extends View.PartTarget<'button' | 'a'>>(builder: B) => parts.trigger(escape(builder)),
        ),
      }),
    })
  },
})

export function TriggerTooltip<Msg, R = never>(
  h: Html.H<Msg>,
  options: {
    readonly key: string
    readonly label: string
    readonly disabled: boolean
    readonly shape?: ShapeVariant
    readonly trigger: (parts: TooltipParts) => View.Input<Msg, R>
  },
) {
  return TriggerTooltipOwner(h, {
    key: options.key,
    props: { disabled: options.disabled },
    view: (parts) =>
      h.span.class('contents').children(options.trigger(parts), tooltipPanel(h, options, parts)),
  })
}
