import { Mount, Subscription, UiSchema, View } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { TooltipProvider } from '@effect/ui-kit/Tooltip'
import { Effect, Queue, Schema, Stream } from 'effect'
import type { ShapeVariant } from './lib/shape.js'
import { tooltipPanel, type TooltipParts } from './tooltip.js'
import { IsolatedTooltip } from './isolated-tooltip.js'

const Side = Schema.Literals(['top', 'bottom', 'left', 'right', 'inline-start', 'inline-end'])
const Align = Schema.Literals(['start', 'center', 'end'])
const Placement = Schema.Struct({ side: Side, align: Align })
const isSide = Schema.is(Side),
  isAlign = Schema.is(Align)
const ObservePlacement = Mount.makeStream('FluidTooltip/Placement', {}, (element: HTMLElement) =>
  Stream.callback<typeof Placement.Type>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const read = () => {
          const side = element.getAttribute('data-side'),
            align = element.getAttribute('data-align')
          if (isSide(side) && isAlign(align)) Queue.offerUnsafe(queue, { side, align })
        }
        const observer = new MutationObserver(read)
        observer.observe(element, {
          attributes: true,
          attributeFilter: ['data-side', 'data-align'],
        })
        read()
        return () => observer.disconnect()
      }),
      (cleanup) => Effect.sync(cleanup),
    ).pipe(Effect.andThen(Effect.never)),
  ),
)
const Message = UiSchema.TaggedEnum({
  Changed: { open: Schema.Boolean, reason: Schema.String },
  Closed: {},
  Disabled: {},
  Placement: Placement.fields,
  Group: { newest: Schema.Finite },
})
const Model = Schema.Struct({
  open: Schema.Boolean,
  side: Side,
  align: Align,
  turn: Schema.Finite,
  instant: Schema.NullOr(Schema.Literals(['focus', 'dismiss', 'delay'])),
})
const TriggerTooltipOwner = Html.component({
  name: 'FluidTriggerTooltip',
  props: Schema.Struct({ disabled: Schema.Boolean }),
  model: Model,
  message: Message,
  reads: {
    provider: {
      owner: TooltipProvider,
      optional: true,
      report: (model, props) => (model.open && !props.disabled ? model.turn : null),
      onChange: (value) => Message.Group({ newest: Math.max(0, ...value.turns) }),
    },
  },
  restore: false,
}).make({
  init: () => ({ open: false, side: 'top', align: 'center', turn: 0, instant: null }),
  update: {
    Changed: ($, { open, reason }) =>
      $.evolve({
        open: open && !$.props.disabled,
        turn: open ? ($.reads.provider?.next ?? 0) : $.model.turn,
        instant: open
          ? reason === 'trigger-focus'
            ? 'focus'
            : reason === 'trigger-hover'
              ? $.reads.provider?.instant
                ? 'delay'
                : null
              : $.model.instant
          : reason === 'escape-key' || reason === 'trigger-press'
            ? 'dismiss'
            : reason === 'trigger-hover'
              ? null
              : $.model.instant,
      }),
    Closed: ($) => $.evolve({ open: false, instant: 'dismiss' }),
    Disabled: ($) => $.evolve({ open: false }),
    Placement: ($, { side, align }) => $.evolve({ side, align }),
    Group: ($, { newest }) =>
      $.model.open && newest > $.model.turn ? $.evolve({ open: false, instant: 'delay' }) : $.model,
  },
  subscriptions: ({ props, model }) =>
    props.disabled && model.open
      ? [Subscription.make('disabled', [true], () => Stream.make(Message.Disabled()))]
      : [],
  parts: (p, model) => {
    const shown = model.open && !p.props.disabled
    const decorate = <B extends View.PartTarget<'div'>>(builder: B) =>
      builder
        .attr('data-open', shown ? '' : undefined)
        .attr('data-closed', shown ? undefined : '')
        .attr('data-side', model.side)
        .attr('data-align', model.align)
        .attr('data-instant', model.instant ?? undefined)
    // Close through the host before native target listeners run. A second SDK
    // part on this trigger may rebind when the tooltip's controlling state changes.
    const dismiss = p.part(['button', 'a'], (builder) =>
      shown
        ? builder
            .on(
              'keydown',
              ({ key, composing }) =>
                key === 'Escape' && !composing ? Message.Closed() : undefined,
              { preventDefault: true },
            )
            .on('click', Message.Closed())
        : builder,
    )
    return p.child(IsolatedTooltip, {
      key: 'tooltip',
      props: {
        open: shown,
        disabled: p.props.disabled,
        delay: p.reads.provider?.instant ? 0 : 600,
        closeDelay: 0,
      },
      onEmit: {
        OpenChange: ({ args: [open, details] }) =>
          Message.Changed({ open, reason: details.reason }),
        OpenChangeComplete: () => undefined,
      },
      parts: (sdk) => {
        const meta = p.part(['button', 'a'], (builder) =>
          builder.attrs({
            'data-popup-open': shown ? '' : undefined,
            'data-tooltip-trigger': p.id('trigger'),
            'data-trigger-disabled': p.props.disabled ? '' : undefined,
          }),
        )
        const observe = p.part('div', (builder) =>
          builder.onMount(ObservePlacement({}).pipe(Mount.map(Message.Placement))),
        )
        const arrowMeta = p.part('div', decorate)
        const parts: TooltipParts = {
          open: shown,
          side: model.side,
          align: model.align,
          trigger: View.wrapPart(
            sdk.trigger,
            <B extends View.PartTarget<'button' | 'a'>>(builder: B) =>
              sdk.trigger(dismiss(meta(builder))),
          ),
          positioner: View.wrapPart(observe, <B extends View.PartTarget<'div'>>(builder: B) =>
            sdk.content(observe(builder), { sideOffset: 8 }),
          ),
          popup: p.part('div', decorate),
          arrow: View.wrapPart(sdk.arrow, <B extends View.PartTarget<'div'>>(builder: B) =>
            sdk.arrow(arrowMeta(builder)),
          ),
        }
        return parts
      },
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
  return TriggerTooltipOwner<Msg, R>(h, {
    key: options.key,
    props: { disabled: options.disabled },
    view: (parts) =>
      h.span.class('contents').children(options.trigger(parts), tooltipPanel(h, options, parts)),
  })
}
