/* @license Derived from mapcn fd8ce8f. MIT. See ../../LICENSE. */
import { Mount, UiSchema, type View } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Button } from '@effect-ui-visuals/fluid/button'
import { MarkerTooltip, type MarkerTooltipContent } from './tooltip.js'
export { MarkerTooltip } from './tooltip.js'
export type { MarkerTooltipContent } from './tooltip.js'
import { BindGeographicAnchor, GeographicAnchorProps, AnchorFact } from './anchor.js'
import { OverlayButton, OverlayPopover, popupClass } from './behaviors.js'

export interface MarkerContentOptions<Msg, R = never> {
  readonly children?: View.Children<Msg, R>
  readonly className?: string
}
export function MarkerContent<Msg, R = never>(
  h: Html.H<Msg>,
  options: MarkerContentOptions<Msg, R> = {},
) {
  return h.span
    .class(`relative block ${options.className ?? ''}`)
    .children(
      options.children ?? [
        h.span
          .attr('aria-hidden', 'true')
          .class(
            'block size-4 rounded-full border-2 border-background bg-[var(--fluid-accent)] shadow-lg',
          ),
      ],
    )
}
export function MarkerLabel<Msg, R = never>(
  h: Html.H<Msg>,
  options: {
    readonly children: View.Children<Msg, R>
    readonly position?: 'top' | 'bottom'
    readonly className?: string
  },
) {
  return h.span
    .class(
      `pointer-events-none absolute left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-medium text-foreground ${options.position === 'bottom' ? 'top-full mt-1' : 'bottom-full mb-1'} ${options.className ?? ''}`,
    )
    .children(options.children)
}

export interface PopupContent<Msg, R = never> {
  readonly children: View.Children<Msg, R>
  readonly title?: string
  readonly className?: string
  readonly closeButton?: boolean
  readonly offset?: number | readonly [number, number]
  readonly closeOnClick?: boolean
  readonly focusAfterOpen?: boolean
  readonly maxWidth?: string
}

const Message = UiSchema.TaggedEnum({
  Pressed: {},
  Opened: {},
  Closed: { reason: Schema.String },
  Anchor: AnchorFact.fields,
})
const Events = UiSchema.TaggedEnum({
  Pressed: {},
  Closed: { reason: Schema.String },
  DragStart: { longitude: Schema.Finite, latitude: Schema.Finite },
  Dragged: { longitude: Schema.Finite, latitude: Schema.Finite },
  DragEnd: { longitude: Schema.Finite, latitude: Schema.Finite },
})
const Props = Schema.Struct({
  label: Schema.String,
  tooltip: Schema.Boolean,
  tooltipLabel: Schema.String,
  tooltipClassName: Schema.String,
  tooltipOffset: Schema.Finite,
  tooltipDisabled: Schema.Boolean,
  popup: Schema.Boolean,
  title: Schema.String,
  closeButton: Schema.Boolean,
  popupClassName: Schema.optionalKey(Schema.String),
  open: Schema.optionalKey(Schema.Boolean),
  initiallyOpen: Schema.Boolean,
  geographic: Schema.optionalKey(GeographicAnchorProps),
  className: Schema.optionalKey(Schema.String),
  marker: Schema.Boolean,
  popupOffset: Schema.Finite,
  popupAlignOffset: Schema.Finite,
  closeOnClick: Schema.Boolean,
  focusAfterOpen: Schema.Boolean,
  maxWidth: Schema.String,
})
const PopupOwner = Html.component({
  name: 'MapcnMarker',
  props: Props,
  model: Schema.Struct({ open: Schema.Boolean, anchored: Schema.Boolean }),
  message: Message,
  events: Events,
  slots: ['content', 'popup', 'tooltip'],
  restore: false,
}).make({
  init: ({ props }) => ({ open: props.initiallyOpen, anchored: props.geographic === undefined }),
  update: {
    Pressed: ($) => $.emit(Events.Pressed()),
    Opened: ($) => $.evolve({ open: true }).emit(Events.Pressed()),
    Closed: ($, { reason }) => $.evolve({ open: false }).emit(Events.Closed({ reason })),
    Anchor: ($, { phase, longitude, latitude }) =>
      phase === 'ready'
        ? $.evolve({ anchored: true })
        : $.emit(
            phase === 'start'
              ? Events.DragStart({ longitude, latitude })
              : phase === 'end'
                ? Events.DragEnd({ longitude, latitude })
                : Events.Dragged({ longitude, latitude }),
          ),
  },
  view: (h, model) => {
    const renderButton = () =>
      h.props.marker
        ? OverlayButton(h, {
            key: 'marker-button',
            props: {},
            onEmit: { Action: () => Message.Pressed() },
            view: (parts) =>
              parts
                .root(
                  h.button
                    .attrs({
                      type: 'button',
                      'aria-label': h.props.label,
                      tabindex: '0',
                      'data-slot': 'map-marker-trigger',
                    })
                    .class(
                      'relative block cursor-pointer touch-none rounded-full bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    ),
                )
                .children(h.slots.content),
          })
        : h.button
            .attrs({ type: 'button', 'aria-label': h.props.label, tabindex: '-1' })
            .class('block size-px border-0 bg-transparent p-0')
    // The marker trigger receives the SDK's own press/keyboard/touch parts. The
    // noninteractive carrier is the only node MapLibre may adopt.
    const content = h.props.popup
      ? OverlayPopover(h, {
          key: 'popup',
          props: { open: model.anchored && (h.props.open ?? model.open), modal: false },
          onEmit: (event) =>
            event._tag === 'OpenChange'
              ? !event.args[0] && event.args[1].reason === 'outside-press' && !h.props.closeOnClick
                ? undefined
                : event.args[0]
                  ? Message.Opened()
                  : Message.Closed({ reason: event.args[1].reason })
              : undefined,
          view: (parts) => {
            const base = h.props.marker
              ? h.button
                  .attrs({
                    type: 'button',
                    'aria-label': h.props.label,
                    tabindex: '0',
                    'data-slot': 'map-marker-trigger',
                  })
                  .class(
                    'relative block cursor-pointer touch-none rounded-full bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                  )
                  .children(h.slots.content)
              : h.button
                  .attrs({ type: 'button', 'aria-label': h.props.label, tabindex: '-1' })
                  .class('block size-px border-0 bg-transparent p-0')
            const trigger = h.props.tooltip
              ? MarkerTooltip(h, {
                  key: 'tooltip',
                  label: h.props.tooltipLabel,
                  className: h.props.tooltipClassName,
                  offset: h.props.tooltipOffset,
                  children: [h.div.children(h.slots.tooltip)],
                  disabled: h.props.tooltipDisabled || (h.props.open ?? model.open),
                  closeOnPress: false,
                  trigger: (tip) => tip.trigger(parts.trigger(base)),
                })
              : parts.trigger(base)
            return h.div.class('contents').children(
              trigger,
              parts.present('content') &&
                parts
                  .content(
                    h.div
                      .class(`${popupClass} ${h.props.popupClassName ?? ''}`)
                      .style(h.props.maxWidth ? { maxWidth: h.props.maxWidth } : {})
                      .attr('data-slot', 'map-popup'),
                    {
                      side: 'top',
                      sideOffset: h.props.popupOffset,
                      alignOffset: h.props.popupAlignOffset,
                      initialFocus: h.props.focusAfterOpen ? 'auto' : 'none',
                    },
                  )
                  .children(
                    parts.title(h.h2.class('sr-only')).children(h.props.title),
                    h.props.closeButton &&
                      parts.close(
                        Button(h, {
                          ariaLabel: 'Close popup',
                          variant: 'ghost',
                          buttonSize: 'icon-compact',
                          className: 'absolute right-1 top-1',
                          children: [closeIcon(h)],
                        }),
                      ),
                    h.slots.popup,
                  ),
            )
          },
        })
      : h.props.tooltip
        ? MarkerTooltip(h, {
            key: 'tooltip',
            label: h.props.tooltipLabel,
            className: h.props.tooltipClassName,
            offset: h.props.tooltipOffset,
            children: [h.div.children(h.slots.tooltip)],
            disabled: h.props.tooltipDisabled,
            trigger: (tip) =>
              OverlayButton(h, {
                key: 'marker-button',
                props: {},
                onEmit: { Action: () => Message.Pressed() },
                view: (parts) =>
                  tip
                    .trigger(
                      parts.root(
                        h.button
                          .attrs({
                            type: 'button',
                            'aria-label': h.props.label,
                            tabindex: '0',
                            'data-slot': 'map-marker-trigger',
                          })
                          .class(
                            'relative block cursor-pointer touch-none rounded-full bg-transparent p-0 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                          ),
                      ),
                    )
                    .children(h.slots.content),
              }),
          })
        : renderButton()
    const host = h.div
      .attrs({ 'data-slot': h.props.marker ? 'map-marker' : 'map-popup-anchor' })
      .class(`pointer-events-auto absolute left-0 top-0 w-max ${h.props.className ?? ''}`)
    return (
      h.props.geographic
        ? host
            .style({ visibility: 'hidden' })
            .onMount(BindGeographicAnchor(h.props.geographic).pipe(Mount.map(Message.Anchor)))
        : host.class('relative')
    ).children(content)
  },
})

const MarkerPopupOwner = Html.component({
  name: 'MapcnMarkerPopup',
  props: Schema.Struct({ closeOnClick: Schema.Boolean }),
  model: Schema.Struct({ open: Schema.Boolean }),
  message: Message,
  restore: false,
}).make({
  init: () => ({ open: false }),
  update: {
    Opened: ($) => $.evolve({ open: true }),
    Closed: ($) => $.evolve({ open: false }),
    Pressed: ($) => $.model,
    Anchor: ($) => $.model,
  },
  parts: (p, model) =>
    p.child(OverlayPopover, {
      key: 'popup',
      props: { open: model.open, modal: false },
      onEmit: (event) =>
        event._tag === 'OpenChange'
          ? !event.args[0] && event.args[1].reason === 'outside-press' && !p.props.closeOnClick
            ? undefined
            : event.args[0]
              ? Message.Opened()
              : Message.Closed({ reason: event.args[1].reason })
          : undefined,
      parts: (parts) => parts,
    }),
})
type PopupParts = Parameters<Parameters<typeof OverlayPopover>[1]['view']>[0]

export interface MapMarkerOptions<Msg, R = never> extends GeographicAnchorProps {
  readonly key: string
  readonly label?: string
  readonly children?: View.Children<Msg, R>
  readonly className?: string
  readonly popup?: PopupContent<Msg, R>
  readonly tooltip?: string | MarkerTooltipContent<Msg, R>
  readonly onPress?: Msg
  readonly onDragStart?: (position: {
    readonly longitude: number
    readonly latitude: number
  }) => Msg
  readonly onDrag?: (position: { readonly longitude: number; readonly latitude: number }) => Msg
  readonly onDragEnd?: (position: { readonly longitude: number; readonly latitude: number }) => Msg
}
export function MapMarker<Msg, R = never>(h: Html.H<Msg>, options: MapMarkerOptions<Msg, R>) {
  return PopupOwner(h, {
    key: options.key,
    props: {
      label: options.label ?? `Map marker at ${options.longitude}, ${options.latitude}`,
      tooltip: options.tooltip !== undefined,
      tooltipLabel:
        typeof options.tooltip === 'string' ? options.tooltip : (options.tooltip?.label ?? ''),
      tooltipClassName:
        typeof options.tooltip === 'string' ? '' : (options.tooltip?.className ?? ''),
      tooltipOffset: typeof options.tooltip === 'string' ? 8 : (options.tooltip?.offset ?? 8),
      tooltipDisabled:
        typeof options.tooltip === 'string' ? false : options.tooltip?.disabled === true,
      popup: options.popup !== undefined,
      title: options.popup?.title ?? options.label ?? 'Map location',
      popupClassName: options.popup?.className ?? '',
      closeButton: options.popup?.closeButton === true,
      initiallyOpen: false,
      geographic: geographicProps(options),
      marker: true,
      className: options.className ?? '',
      ...popupOffsets(options.popup?.offset),
      closeOnClick: options.popup?.closeOnClick !== false,
      focusAfterOpen: options.popup?.focusAfterOpen !== false,
      maxWidth: options.popup?.maxWidth ?? '',
    },
    slots: {
      content: MarkerContent(
        h,
        options.children === undefined ? {} : { children: options.children },
      ),
      popup: h.div.children(options.popup?.children),
      tooltip: h.div.children(
        typeof options.tooltip === 'string'
          ? options.tooltip
          : (options.tooltip?.children ?? [options.tooltip?.label ?? '']),
      ),
    },
    onEmit: {
      Pressed: () => options.onPress,
      Closed: () => undefined,
      DragStart: (position) => options.onDragStart?.(position),
      Dragged: (position) => options.onDrag?.(position),
      DragEnd: (position) => options.onDragEnd?.(position),
    },
  })
}

/** An independent geographic popup; closing asks its parent and retains UI ownership. */
export function MapPopup<Msg, R = never>(
  h: Html.H<Msg>,
  options: PopupContent<Msg, R> &
    Omit<GeographicAnchorProps, 'offset'> & {
      readonly key: string
      readonly label?: string
      readonly open?: boolean
      readonly onClose?: Msg
    },
) {
  return PopupOwner(h, {
    key: options.key,
    props: {
      label: options.label ?? 'Map location',
      title: options.title ?? options.label ?? 'Map location',
      popup: true,
      marker: false,
      tooltip: false,
      tooltipLabel: '',
      tooltipClassName: '',
      tooltipOffset: 8,
      tooltipDisabled: false,
      closeButton: options.closeButton === true,
      initiallyOpen: true,
      ...(options.open === undefined ? {} : { open: options.open }),
      geographic: geographicProps({ ...options, offset: [0, 0] }),
      popupClassName: options.className ?? '',
      ...popupOffsets(options.offset),
      closeOnClick: options.closeOnClick !== false,
      focusAfterOpen: options.focusAfterOpen !== false,
      maxWidth: options.maxWidth ?? '',
    },
    slots: {
      content: h.span.children(),
      popup: h.div.children(options.children),
      tooltip: h.span.children(),
    },
    onEmit: (event) => (event._tag === 'Closed' ? options.onClose : undefined),
  })
}

/** Explicit composition replaces React's implicit marker context. */
export function MarkerPopup<Msg, R = never>(
  h: Html.H<Msg>,
  options: PopupContent<Msg, R> & {
    readonly key: string
    readonly label: string
    readonly trigger: (parts: PopupParts) => View.Input<Msg, R>
  },
) {
  return MarkerPopupOwner<Msg, R>(h, {
    key: options.key,
    props: { closeOnClick: options.closeOnClick !== false },
    view: (parts) =>
      h.span.class('contents').children(
        options.trigger(parts),
        parts.present('content') &&
          parts
            .content(
              h.div
                .class(`${popupClass} ${options.className ?? ''}`)
                .style(options.maxWidth ? { maxWidth: options.maxWidth } : {})
                .attr('data-slot', 'map-popup'),
              {
                side: 'top',
                sideOffset: popupOffsets(options.offset).popupOffset,
                alignOffset: popupOffsets(options.offset).popupAlignOffset,
                initialFocus: options.focusAfterOpen === false ? 'none' : 'auto',
              },
            )
            .children(
              parts.title(h.h2.class('sr-only')).children(options.title ?? options.label),
              options.closeButton &&
                parts.close(
                  Button(h, {
                    ariaLabel: 'Close popup',
                    variant: 'ghost',
                    buttonSize: 'icon-compact',
                    className: 'absolute right-1 top-1',
                    children: [closeIcon(h)],
                  }),
                ),
              options.children,
            ),
      ),
  })
}
function geographicProps(options: GeographicAnchorProps): GeographicAnchorProps {
  return {
    longitude: options.longitude,
    latitude: options.latitude,
    ...(options.anchor === undefined ? {} : { anchor: options.anchor }),
    ...(options.offset === undefined ? {} : { offset: options.offset }),
    ...(options.rotation === undefined ? {} : { rotation: options.rotation }),
    ...(options.rotationAlignment === undefined
      ? {}
      : { rotationAlignment: options.rotationAlignment }),
    ...(options.pitchAlignment === undefined ? {} : { pitchAlignment: options.pitchAlignment }),
    ...(options.draggable === undefined ? {} : { draggable: options.draggable }),
    ...(options.opacity === undefined ? {} : { opacity: options.opacity }),
    ...(options.opacityWhenCovered === undefined
      ? {}
      : { opacityWhenCovered: options.opacityWhenCovered }),
  }
}
function popupOffsets(offset: number | readonly [number, number] | undefined) {
  return {
    popupOffset: typeof offset === 'number' ? offset : offset === undefined ? 12 : -offset[1],
    popupAlignOffset: typeof offset === 'number' || offset === undefined ? 0 : offset[0],
  }
}

function closeIcon<Msg>(h: Html.H<Msg>) {
  return h.svg
    .attrs({
      viewBox: '0 0 24 24',
      width: '14',
      height: '14',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.5',
      'aria-hidden': 'true',
    })
    .children(h.path.attr('d', 'M18 6 6 18M6 6l12 12'))
}
