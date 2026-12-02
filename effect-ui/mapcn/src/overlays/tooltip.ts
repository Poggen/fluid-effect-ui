/* @license Fluid/mapcn tooltip presentation. MIT. See ../../LICENSE. */
import { Subscription, UiSchema, type View } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { tooltip } from '@ui-sdk/core/tooltip'
import { createParts } from '@ui-sdk/effect/primitive'
import { Schema, Stream } from 'effect'

const SdkTooltip = createParts(
  tooltip,
  { trigger: 'button', content: 'div' },
  {
    name: 'MapcnTooltip',
    yieldTo: { trigger: ['data-slot', 'aria-label', 'tabindex'], content: ['data-slot'] },
  },
)
export type MarkerTooltipParts = Parameters<Parameters<typeof SdkTooltip>[1]['view']>[0]
const Message = UiSchema.TaggedEnum({ Changed: { open: Schema.Boolean } })
const TooltipOwner = Html.component({
  name: 'MapcnMarkerTooltip',
  props: Schema.Struct({ disabled: Schema.Boolean, closeOnPress: Schema.Boolean }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message,
  restore: false,
}).make({
  init: () => ({ open: false }),
  update: { Changed: ($, { open }) => $.evolve({ open: open && !$.props.disabled }) },
  subscriptions: ({ props, model }) =>
    props.disabled && model.open
      ? [Subscription.make('disabled', [true], () => Stream.make(Message.Changed({ open: false })))]
      : [],
  parts: (p, model) =>
    p.child(SdkTooltip, {
      key: 'tooltip',
      props: {
        open: model.open && !p.props.disabled,
        disabled: p.props.disabled,
        closeOnPress: p.props.closeOnPress,
        type: 'description',
      },
      onEmit: (event) =>
        event._tag === 'OpenChange' ? Message.Changed({ open: event.args[0] }) : undefined,
      parts: (parts) => parts,
    }),
})

export interface MarkerTooltipContent<Msg, R = never> {
  readonly label?: string
  readonly children?: View.Children<Msg, R>
  readonly disabled?: boolean
  readonly className?: string
  readonly offset?: number
  readonly closeOnPress?: boolean
}
/** Rich, noninteractive descriptions use the SDK's real tooltip role and focus/hover behavior. */
export function MarkerTooltip<Msg, R = never>(
  h: Html.H<Msg>,
  options: MarkerTooltipContent<Msg, R> & {
    readonly key: string
    readonly trigger: (parts: MarkerTooltipParts) => View.Input<Msg, R>
  },
) {
  return TooltipOwner<Msg, R>(h, {
    key: options.key,
    props: { disabled: options.disabled === true, closeOnPress: options.closeOnPress !== false },
    view: (parts) =>
      h.span
        .class('contents')
        .children(
          options.trigger(parts),
          parts
            .content(
              h.div
                .attrs({ 'data-slot': 'tooltip', 'data-mapcn-tooltip': '' })
                .class(
                  `pointer-events-none z-[var(--z-tooltip,70)] m-0 rounded-md bg-foreground px-2 py-1 text-xs text-background shadow-md outline-none origin-(--transform-origin) transition-[opacity,translate,scale] duration-160 ease-out data-starting-style:opacity-0 data-starting-style:scale-95 data-ending-style:opacity-0 data-ending-style:scale-95 data-instant:transition-none motion-reduce:transition-none ${options.className ?? ''}`,
                ),
              { side: 'top', sideOffset: options.offset ?? 8 },
            )
            .children(options.children ?? [options.label ?? '']),
        ),
  })
}
