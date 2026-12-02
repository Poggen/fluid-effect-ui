import { Mount, UiSchema } from '@effect/ui'
import { Effect, Queue, Schema, Stream, SubscriptionRef } from 'effect'
import type * as MapLibre from 'maplibre-gl'
import {
  cameraOptions,
  coordinate,
  MapConfiguration,
  MapViewport,
  resolveStyle,
} from './map-options'
import type { MapStyleOption, MapTheme } from './map-options'
import { MapSession } from './runtime'

export const MapEvent = UiSchema.TaggedEnum({
  Ready: {},
  Failed: { detail: Schema.String },
  ViewportChanged: { viewport: MapViewport },
})

const viewportOf = (map: MapLibre.Map): MapViewport => {
  const { lng, lat } = map.getCenter()
  return {
    center: [lng, lat],
    zoom: map.getZoom(),
    bearing: map.getBearing(),
    pitch: map.getPitch(),
  }
}

const readTheme = (
  document: Document,
  scheme: MediaQueryList | undefined,
): typeof MapTheme.Type => {
  const { classList, dataset } = document.documentElement
  if (classList.contains('dark') || dataset.theme === 'dark') return 'dark'
  if (classList.contains('light') || dataset.theme === 'light') return 'light'
  return scheme?.matches ? 'dark' : 'light'
}

const optionsFor = (
  node: HTMLElement,
  configuration: MapConfiguration,
  style: MapStyleOption,
): MapLibre.MapOptions => {
  const {
    center,
    zoom,
    bearing,
    pitch,
    ariaLabel,
    viewport,
    cameraTransition,
    projection,
    styles,
    theme,
    blank,
    workerUrl,
    maxBounds,
    attributionControl,
    ...options
  } = configuration
  void cameraTransition
  void ariaLabel
  void projection
  void styles
  void theme
  void blank
  void workerUrl
  return {
    container: node,
    style,
    renderWorldCopies: false,
    attributionControl:
      attributionControl === false
        ? false
        : {
            compact: attributionControl?.compact ?? true,
            ...(attributionControl?.customAttribution === undefined
              ? {}
              : {
                  customAttribution:
                    typeof attributionControl.customAttribution === 'string'
                      ? attributionControl.customAttribution
                      : Array.from(attributionControl.customAttribution),
                }),
          },
    ...options,
    ...(maxBounds === undefined
      ? {}
      : { maxBounds: [coordinate(maxBounds[0]), coordinate(maxBounds[1])] }),
    ...cameraOptions({
      ...(center === undefined ? {} : { center }),
      ...(zoom === undefined ? {} : { zoom }),
      ...(bearing === undefined ? {} : { bearing }),
      ...(pitch === undefined ? {} : { pitch }),
      ...viewport,
    }),
  }
}

const causeText = (cause: unknown): string =>
  cause instanceof Error ? cause.message : String(cause)

const cameraDiffers = (from: MapViewport, to: MapConfiguration['viewport']) =>
  to !== undefined &&
  ((to.center !== undefined &&
    (Math.abs(from.center[0] - to.center[0]) > 1e-8 ||
      Math.abs(from.center[1] - to.center[1]) > 1e-8)) ||
    (to.zoom !== undefined && Math.abs(from.zoom - to.zoom) > 1e-8) ||
    (to.bearing !== undefined && Math.abs(from.bearing - to.bearing) > 1e-8) ||
    (to.pitch !== undefined && Math.abs(from.pitch - to.pitch) > 1e-8))

const MountArgs = MapConfiguration.mapFields((fields) => ({
  ...fields,
  observeViewport: Schema.Boolean,
}))

export const MountMap = Mount.makeStream(
  'Mapcn/Renderer',
  { args: MountArgs },
  (node: HTMLElement, initial, changes) =>
    Stream.callback<typeof MapEvent.Type, never, MapSession>((send) =>
      Effect.gen(function* () {
        const session = yield* MapSession
        const libre = yield* Effect.tryPromise({
          try: () => import('maplibre-gl'),
          catch: causeText,
        })
        if (initial.workerUrl !== undefined) libre.setWorkerUrl(initial.workerUrl)
        else if (!libre.getWorkerUrl()) {
          libre.setWorkerUrl(
            'https://unpkg.com/maplibre-gl@' + libre.getVersion() + '/dist/maplibre-gl-worker.mjs',
          )
        }
        const scheme = node.ownerDocument.defaultView?.matchMedia('(prefers-color-scheme: dark)')
        let configuration = initial
        const themeFor = () => configuration.theme ?? readTheme(node.ownerDocument, scheme)
        let resolvedTheme = themeFor()
        const theme = yield* SubscriptionRef.make(resolvedTheme)
        const changesToTheme = yield* Queue.sliding<typeof MapTheme.Type>(1)
        yield* Stream.runForEach(Stream.fromQueue(changesToTheme), (next) =>
          SubscriptionRef.set(theme, next),
        ).pipe(Effect.forkScoped)
        const styleFor = () => resolveStyle(configuration, resolvedTheme)
        const style = styleFor()
        let styleKey = JSON.stringify(style)
        const map = yield* Effect.acquireRelease(
          Effect.try({
            try: () => new libre.Map(optionsFor(node, initial, style)),
            catch: causeText,
          }),
          (instance) => Effect.sync(() => instance.remove()),
        )
        let ready = false
        const labelCanvas = () =>
          map.getCanvas().setAttribute('aria-label', configuration.ariaLabel ?? 'Interactive map')
        const onStyle = () => {
          const projection = configuration.projection
          if (projection !== undefined && map.getProjection()?.type !== projection.type)
            map.setProjection(projection)
          if (!ready) {
            ready = true
            Queue.offerUnsafe(send, MapEvent.Ready())
          }
        }
        const onError = ({ error }: MapLibre.ErrorEvent) => {
          if (!ready) Queue.offerUnsafe(send, MapEvent.Failed({ detail: causeText(error) }))
        }
        const onMove = (event: MapLibre.MapEventType['move']) => {
          if (!('mapcnCamera' in event) && configuration.observeViewport) {
            Queue.offerUnsafe(send, MapEvent.ViewportChanged({ viewport: viewportOf(map) }))
          }
        }
        const updateStyle = () => {
          const nextTheme = themeFor()
          if (nextTheme !== resolvedTheme) {
            resolvedTheme = nextTheme
            Queue.offerUnsafe(changesToTheme, nextTheme)
          }
          const next = styleFor()
          const nextKey = JSON.stringify(next)
          if (nextKey === styleKey) return
          styleKey = nextKey
          map.setStyle(next, { diff: false })
        }
        yield* Effect.acquireRelease(
          Effect.sync(() => {
            const styleSubscription = map.on('style.load', onStyle)
            const moveSubscription = map.on('move', onMove)
            const errorSubscription = map.on('error', onError)
            const theme = new MutationObserver(updateStyle)
            theme.observe(node.ownerDocument.documentElement, {
              attributes: true,
              attributeFilter: ['class', 'data-theme'],
            })
            scheme?.addEventListener('change', updateStyle)
            labelCanvas()
            if (map.isStyleLoaded()) onStyle()
            return () => {
              theme.disconnect()
              scheme?.removeEventListener('change', updateStyle)
              styleSubscription.unsubscribe()
              moveSubscription.unsubscribe()
              errorSubscription.unsubscribe()
            }
          }),
          (dispose) => Effect.sync(dispose),
        )
        const lease = yield* Effect.acquireRelease(
          session.attach({ map, libre, theme }),
          (lease) => lease?.release ?? Effect.void,
        )
        if (lease === undefined)
          return yield* Effect.fail('Each map needs its own provideMap component.')
        yield* Stream.runForEach(changes, (next) =>
          Effect.sync(() => {
            const previous = configuration
            configuration = next
            if (previous.ariaLabel !== next.ariaLabel) labelCanvas()
            updateStyle()
            if (previous.projection?.type !== next.projection?.type && map.isStyleLoaded())
              onStyle()
            if (next.viewport !== undefined && cameraDiffers(viewportOf(map), next.viewport)) {
              const camera = cameraOptions(next.viewport)
              if (next.cameraTransition === 'fly') map.flyTo(camera, { mapcnCamera: true })
              else map.jumpTo(camera, { mapcnCamera: true })
            }
          }),
        ).pipe(Effect.forkScoped)
      }).pipe(Effect.catch((detail) => Queue.offer(send, MapEvent.Failed({ detail })))),
    ),
)
