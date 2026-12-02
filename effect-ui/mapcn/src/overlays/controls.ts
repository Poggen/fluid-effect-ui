/* @license Derived from mapcn fd8ce8f. MIT. See ../../LICENSE. */
import { Command, Component, Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { Button } from '@effect-ui-visuals/fluid/button'
import { TriggerTooltip } from '@effect-ui-visuals/fluid/trigger-tooltip'
import { MapSession } from '../runtime.js'
import { OverlayButton } from './behaviors.js'

const Action = Schema.Literals(['zoom-in', 'zoom-out', 'compass', 'locate', 'fullscreen'])
const Position = Schema.Literals(['top-left', 'top-right', 'bottom-left', 'bottom-right'])
const Result = Schema.Union([
  Schema.TaggedStruct('Completed', {}),
  Schema.TaggedStruct('Located', { longitude: Schema.Finite, latitude: Schema.Finite }),
])
export class PerformMapControl extends Command.Service<PerformMapControl>()('Mapcn/Control', {
  args: { action: Action },
  success: Result,
  error: Schema.String,
}) {
  static readonly layer = this.toLayer(
    Effect.gen(function* () {
      const session = yield* MapSession
      return Effect.fn('Mapcn.performControl')(function* ({
        action,
      }: {
        action: typeof Action.Type
      }) {
        const { map } = yield* session.ready
        const document = map.getContainer().ownerDocument
        const view = document.defaultView
        const reduced = view?.matchMedia('(prefers-reduced-motion: reduce)').matches === true
        switch (action) {
          case 'zoom-in':
          case 'zoom-out':
            yield* Effect.sync(() =>
              map.zoomTo(map.getZoom() + (action === 'zoom-in' ? 1 : -1), {
                duration: reduced ? 0 : 300,
              }),
            )
            break
          case 'compass':
            yield* Effect.sync(() => map.resetNorthPitch({ duration: reduced ? 0 : 300 }))
            break
          case 'locate': {
            const position = yield* Effect.callback<GeolocationPosition, string>((resume) => {
              const location = view?.navigator.geolocation
              if (!location) {
                resume(Effect.fail('Geolocation is unavailable'))
                return
              }
              let active = true
              location.getCurrentPosition(
                (position) => {
                  if (active) resume(Effect.succeed(position))
                },
                (error) => {
                  if (active) resume(Effect.fail(error.message))
                },
                { timeout: 10000 },
              )
              // Browsers cannot cancel getCurrentPosition. A closed owner cannot
              // publish or move its map when the pending native callback returns.
              return Effect.sync(() => {
                active = false
              })
            })
            const { longitude, latitude } = position.coords
            yield* Effect.sync(() =>
              map.flyTo({ center: [longitude, latitude], zoom: 14, duration: reduced ? 0 : 1500 }),
            )
            return { _tag: 'Located', longitude, latitude } as const
          }
          case 'fullscreen':
            yield* Effect.tryPromise({
              try: () =>
                document.fullscreenElement
                  ? document.exitFullscreen()
                  : (
                      map.getContainer().closest<HTMLElement>('[data-mapcn-root]') ??
                      map.getContainer()
                    ).requestFullscreen(),
              catch: (error) =>
                error instanceof Error ? error.message : 'Fullscreen is unavailable',
            })
            break
        }
        return { _tag: 'Completed' } as const
      })
    }),
  )
}

/** Compass rendering belongs to its node's scope; MapLibre supplies bearing/pitch. */
export const BindCompass = Mount.make('Mapcn/Compass', {}, (node: SVGElement) =>
  Effect.gen(function* () {
    const { map } = yield* (yield* MapSession).ready
    yield* Effect.acquireRelease(
      Effect.sync(() => {
        const update = () => {
          node.style.transform = `rotateX(${map.getPitch()}deg) rotateZ(${-map.getBearing()}deg)`
        }
        map.on('rotate', update)
        map.on('pitch', update)
        update()
        return () => {
          map.off('rotate', update)
          map.off('pitch', update)
        }
      }),
      (dispose) => Effect.sync(dispose),
    )
    return yield* Effect.never
  }),
)

const Events = UiSchema.TaggedEnum({
  Located: { longitude: Schema.Finite, latitude: Schema.Finite },
  Failed: { action: Action, detail: Schema.String },
})
const Message = UiSchema.TaggedEnum({
  Pressed: { action: Action },
  Completed: { result: Result },
  Failed: { action: Action, detail: Schema.String },
})
const Props = Schema.Struct({
  position: Position,
  showZoom: Schema.Boolean,
  showCompass: Schema.Boolean,
  showLocate: Schema.Boolean,
  showFullscreen: Schema.Boolean,
  className: Schema.optionalKey(Schema.String),
})
const positionClass = {
  'top-left': 'left-2 top-2',
  'top-right': 'right-2 top-2',
  'bottom-left': 'left-2 bottom-10',
  'bottom-right': 'right-2 bottom-10',
}
const ControlsOwner = Html.component({
  name: 'MapcnControls',
  props: Props,
  model: Schema.Struct({ locating: Schema.Boolean, error: Schema.String }),
  message: Message,
  events: Events,
  restore: false,
}).make({
  init: () => ({ locating: false, error: '' }),
  update: {
    Pressed: ($, { action }) =>
      action === 'locate' && $.model.locating
        ? $.model
        : $.evolve({ locating: action === 'locate' || $.model.locating, error: '' }).run(
            PerformMapControl.make({ action }).pipe(
              Command.match({
                onSuccess: (result) => Message.Completed({ result }),
                onFailure: (detail) => Message.Failed({ action, detail }),
              }),
            ),
          ),
    Completed: ($, { result }) =>
      result._tag === 'Located'
        ? $.evolve({ locating: false }).emit(Events.Located(result))
        : $.model,
    Failed: ($, { action, detail }) =>
      $.evolve({ locating: action === 'locate' ? false : $.model.locating, error: detail }).emit(
        Events.Failed({ action, detail }),
      ),
  },
  view: (h, model) => {
    const control = (action: typeof Action.Type, label: string) =>
      TriggerTooltip(h, {
        key: `${action}-tooltip`,
        label,
        disabled: false,
        trigger: (tip) =>
          OverlayButton(h, {
            key: action,
            props: { disabled: action === 'locate' && model.locating, type: 'button' },
            onEmit: { Action: () => Message.Pressed({ action }) },
            view: (parts) =>
              tip
                .trigger(
                  parts.root(
                    Button(h, {
                      ariaLabel: label,
                      variant: 'ghost',
                      buttonSize: 'icon',
                      disabled: action === 'locate' && model.locating,
                      loading: action === 'locate' && model.locating,
                      className: 'size-8 rounded-none first:rounded-t-md last:rounded-b-md',
                      children: [icon(h, action)],
                    }),
                  ),
                )
                .attrs({ title: label, tabindex: '0' }),
          }),
      })
    const group = (...children: ReadonlyArray<ReturnType<typeof control>>) =>
      h.div
        .class(
          'flex flex-col overflow-hidden rounded-md border border-border bg-background shadow-sm [&>span:not(:last-child)_button]:border-b',
        )
        .children(children)
    return h.div
      .attrs({ 'data-slot': 'map-controls', role: 'group', 'aria-label': 'Map controls' })
      .class(
        `pointer-events-auto absolute z-10 flex flex-col gap-1.5 ${positionClass[h.props.position]} ${h.props.className ?? ''}`,
      )
      .children(
        h.props.showZoom && group(control('zoom-in', 'Zoom in'), control('zoom-out', 'Zoom out')),
        h.props.showCompass && group(control('compass', 'Reset bearing to north')),
        h.props.showLocate && group(control('locate', 'Find my location')),
        h.props.showFullscreen && group(control('fullscreen', 'Toggle fullscreen')),
        h.span
          .attrs({ role: 'status', 'aria-live': 'polite' })
          .class('sr-only')
          .children(model.error),
      )
  },
})
const ControlsLive = Component.provide(ControlsOwner, PerformMapControl.layer)

export interface MapControlsOptions<Msg> {
  readonly key: string
  readonly position?: typeof Position.Type
  readonly showZoom?: boolean
  readonly showCompass?: boolean
  readonly showLocate?: boolean
  readonly showFullscreen?: boolean
  readonly className?: string
  readonly onLocate?: (position: { readonly longitude: number; readonly latitude: number }) => Msg
  readonly onError?: (error: {
    readonly action: typeof Action.Type
    readonly detail: string
  }) => Msg
}
export function MapControls<Msg>(h: Html.H<Msg>, options: MapControlsOptions<Msg>) {
  return ControlsLive(h, {
    key: options.key,
    props: {
      position: options.position ?? 'bottom-right',
      showZoom: options.showZoom !== false,
      showCompass: options.showCompass === true,
      showLocate: options.showLocate === true,
      showFullscreen: options.showFullscreen === true,
      className: options.className ?? '',
    },
    onEmit: {
      Located: (position) => options.onLocate?.(position),
      Failed: (error) => options.onError?.(error),
    },
  })
}

function icon<Msg>(h: Html.H<Msg>, action: typeof Action.Type) {
  const svg = h.svg.attrs({
    viewBox: '0 0 24 24',
    width: '16',
    height: '16',
    fill: 'none',
    stroke: 'currentColor',
    'stroke-width': '1.5',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
  })
  switch (action) {
    case 'zoom-in':
      return svg.children(h.path.attr('d', 'M12 5v14M5 12h14'))
    case 'zoom-out':
      return svg.children(h.path.attr('d', 'M5 12h14'))
    case 'compass':
      return svg
        .style({ transformStyle: 'preserve-3d' })
        .onMount(BindCompass({}))
        .children(
          h.path.attrs({ d: 'M12 2 16 12H12V2Z', fill: '#ef4444', stroke: 'none' }),
          h.path.attrs({ d: 'M12 2 8 12H12V2Z', fill: '#fca5a5', stroke: 'none' }),
          h.path.attrs({
            d: 'M12 22 16 12H12V22Z',
            fill: 'currentColor',
            opacity: '0.6',
            stroke: 'none',
          }),
          h.path.attrs({
            d: 'M12 22 8 12H12V22Z',
            fill: 'currentColor',
            opacity: '0.3',
            stroke: 'none',
          }),
        )
    case 'locate':
      return svg.children(
        h.circle.attrs({ cx: '12', cy: '12', r: '7' }),
        h.circle.attrs({ cx: '12', cy: '12', r: '2' }),
        h.path.attr('d', 'M12 2v3M12 19v3M2 12h3M19 12h3'),
      )
    case 'fullscreen':
      return svg.children(h.path.attr('d', 'M8 3H3v5M16 3h5v5M3 16v5h5M21 16v5h-5'))
  }
}
