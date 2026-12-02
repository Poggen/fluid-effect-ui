import { Component, Mount } from '@effect/ui'
import { Html } from '@effect/ui/html'
import {
  latest,
  validate,
  type AllPaintProperties,
  type AllLayoutProperties,
} from '@maplibre/maplibre-gl-style-spec'
import { Effect, Queue, Schema, Stream, SubscriptionRef } from 'effect'
import type {
  GeoJSONSourceSpecification,
  LayerSpecification,
  MapLayerMouseEvent,
  MapGeoJSONFeature,
  FillLayerSpecification,
  Map as NativeMap,
} from 'maplibre-gl'
import { MapSession } from '../runtime.js'

export interface LayerConfiguration {
  readonly sourceId: string
  readonly source: GeoJSONSourceSpecification
  readonly layers: ReadonlyArray<LayerSpecification>
  readonly beforeId?: string
  readonly interactive: boolean
  readonly hover: boolean
  readonly raise: boolean
  readonly eventLayers: ReadonlyArray<string>
  readonly cluster?: { readonly layerId: string; readonly autoExpand: boolean }
  readonly themeDefaults?: { readonly fillLayerId?: string; readonly lineLayerId?: string }
}

const Envelope = Schema.Struct({
  sourceId: Schema.String,
  source: Schema.Struct({ type: Schema.Literal('geojson') }),
  layers: Schema.Array(Schema.Struct({ id: Schema.String, type: Schema.String })),
  beforeId: Schema.optionalKey(Schema.String),
  interactive: Schema.Boolean,
  hover: Schema.Boolean,
  raise: Schema.Boolean,
  eventLayers: Schema.Array(Schema.String),
  cluster: Schema.optionalKey(
    Schema.Struct({ layerId: Schema.String, autoExpand: Schema.Boolean }),
  ),
  themeDefaults: Schema.optionalKey(
    Schema.Struct({
      fillLayerId: Schema.optionalKey(Schema.String),
      lineLayerId: Schema.optionalKey(Schema.String),
    }),
  ),
})

/** Foreign style expressions are checked by the matching official style-spec validator. */
export const LayerConfigurationSchema = Schema.declare<LayerConfiguration>(
  (input): input is LayerConfiguration => {
    if (!Schema.is(Envelope)(input)) return false
    if (!input.eventLayers.every((id) => input.layers.some((layer) => layer.id === id)))
      return false
    const style = {
      version: 8,
      sources: { [input.sourceId]: input.source },
      layers: input.layers,
      glyphs: 'https://example.invalid/fonts/{fontstack}/{range}.pbf',
    }
    return (
      validate({ key: '', value: style, valueSpec: latest.$root, styleSpec: latest, style })
        .length === 0
    )
  },
)

const FillPaintSchema = Schema.declare<NonNullable<FillLayerSpecification['paint']>>(
  (input): input is NonNullable<FillLayerSpecification['paint']> => {
    const style = {
      version: 8,
      sources: { geometry: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } } },
      layers: [{ id: 'fill', type: 'fill', source: 'geometry', paint: input }],
    }
    return (
      validate({ key: '', value: style, valueSpec: latest.$root, styleSpec: latest, style })
        .length === 0
    )
  },
)

export interface MapLayerEvent {
  readonly kind: 'click' | 'mouseenter' | 'mousemove' | 'mouseleave'
  readonly layerId: string
  readonly feature: MapGeoJSONFeature | undefined
  readonly longitude: number
  readonly latitude: number
  readonly originalEvent: MapLayerMouseEvent
}

export interface LayerEvents<Msg> {
  readonly onClick?: (event: MapLayerEvent) => Msg | Component.Noop
  readonly onMouseEnter?: (event: MapLayerEvent) => Msg | Component.Noop
  readonly onMouseLeave?: (event: MapLayerEvent) => Msg | Component.Noop
  readonly onHover?: (event: MapLayerEvent | null) => Msg | Component.Noop
}

const equal = (left: unknown, right: unknown) => JSON.stringify(left) === JSON.stringify(right)

const fixedSourceOptions = (source: GeoJSONSourceSpecification) => {
  const { data, cluster, clusterRadius, clusterMaxZoom, ...fixed } = source
  void data
  void cluster
  void clusterRadius
  void clusterMaxZoom
  return fixed
}

function patchPaint(
  map: NativeMap,
  id: string,
  previous: AllPaintProperties,
  next: AllPaintProperties,
) {
  const keys = [...new Set([...Object.keys(previous), ...Object.keys(next)])].filter(
    (key): key is keyof AllPaintProperties => key in previous || key in next,
  )
  for (const key of keys)
    if (!equal(previous[key], next[key])) map.setPaintProperty(id, key, next[key])
}

function patchLayout(
  map: NativeMap,
  id: string,
  previous: AllLayoutProperties,
  next: AllLayoutProperties,
) {
  const keys = [...new Set([...Object.keys(previous), ...Object.keys(next)])].filter(
    (key): key is keyof AllLayoutProperties => key in previous || key in next,
  )
  for (const key of keys)
    if (!equal(previous[key], next[key])) map.setLayoutProperty(id, key, next[key])
}

/** The sole native layer host. Every listener, worker request and live update belongs to its Mount scope. */
export const BindMapLayers = Mount.makeStream(
  'Mapcn/Layers',
  { args: { configuration: LayerConfigurationSchema } },
  (_host: HTMLElement, initial, changes) => {
    let config = initial.configuration
    return Stream.callback<MapLayerEvent, never, MapSession>((queue) =>
      Effect.gen(function* () {
        const { ready } = yield* MapSession
        const { map, libre, theme } = yield* ready
        let currentTheme = yield* SubscriptionRef.get(theme)
        let lastLayerSet = ''
        let hovered: string | number | undefined
        let unbind: () => void = () => {}
        const before = () =>
          config.beforeId && map.getLayer(config.beforeId) ? config.beforeId : undefined
        const raise = (force = false) => {
          if (!config.raise) return
          const layerSet = [...map.getLayersOrder()].sort().join('|')
          if (!force && layerSet === lastLayerSet) return
          lastLayerSet = layerSet
          for (const layer of config.layers)
            if (map.getLayer(layer.id)) map.moveLayer(layer.id, before())
        }
        const applyTheme = () => {
          const defaults = config.themeDefaults
          if (defaults?.fillLayerId && map.getLayer(defaults.fillLayerId)) {
            const layer = config.layers.find((candidate) => candidate.id === defaults.fillLayerId)
            const color = layer?.type === 'fill' ? layer.paint?.['fill-color'] : undefined
            const palette = currentTheme === 'dark' ? '#404040' : '#d4d4d4'
            const condition: unknown = Array.isArray(color) ? color[1] : undefined
            const active: unknown = Array.isArray(color) ? color[2] : undefined
            const candidate = {
              'fill-color':
                Array.isArray(color) && color[0] === 'case'
                  ? ['case', condition, active, palette]
                  : palette,
            }
            if (Schema.is(FillPaintSchema)(candidate))
              map.setPaintProperty(defaults.fillLayerId, 'fill-color', candidate['fill-color'])
          }
          if (defaults?.lineLayerId && map.getLayer(defaults.lineLayerId))
            map.setPaintProperty(
              defaults.lineLayerId,
              'line-color',
              currentTheme === 'dark' ? '#171717' : '#ffffff',
            )
        }
        const install = () => {
          if (!map.getSource(config.sourceId)) map.addSource(config.sourceId, config.source)
          for (const layer of config.layers)
            if (!map.getLayer(layer.id)) map.addLayer(layer, before())
          hovered = undefined
          applyTheme()
          raise(true)
        }
        const installWhenReady = () => {
          if (map.isStyleLoaded() || map.getSource(config.sourceId)) install()
          else map.once('idle', install)
        }
        const clearHover = () => {
          if (hovered !== undefined && map.getSource(config.sourceId))
            map.setFeatureState({ source: config.sourceId, id: hovered }, { hover: false })
          hovered = undefined
        }
        const remove = (owned: LayerConfiguration) => {
          if (!map.getStyle()) return
          for (const layer of [...owned.layers].reverse())
            if (map.getLayer(layer.id)) map.removeLayer(layer.id)
          if (map.getSource(owned.sourceId)) map.removeSource(owned.sourceId)
        }
        const bind = () => {
          if (!config.interactive) return () => {}
          const releases: Array<() => void> = []
          for (const layerId of config.eventLayers) {
            for (const kind of ['click', 'mouseenter', 'mousemove', 'mouseleave'] as const) {
              const listener = (event: MapLayerMouseEvent) => {
                const feature = event.features?.[0]
                if (kind === 'mouseleave') {
                  clearHover()
                  map.getCanvas().style.cursor = ''
                } else {
                  map.getCanvas().style.cursor = 'pointer'
                  if (config.hover && hovered !== feature?.id) {
                    clearHover()
                    hovered = feature?.id
                    if (hovered !== undefined)
                      map.setFeatureState({ source: config.sourceId, id: hovered }, { hover: true })
                  }
                }
                Queue.offerUnsafe(queue, {
                  kind,
                  layerId,
                  feature,
                  longitude: event.lngLat.lng,
                  latitude: event.lngLat.lat,
                  originalEvent: event,
                })
              }
              map.on(kind, layerId, listener)
              releases.push(() => map.off(kind, layerId, listener))
            }
          }
          return () => {
            for (const release of releases) release()
          }
        }
        yield* Effect.acquireRelease(
          Effect.sync(() => {
            unbind = bind()
            map.on('style.load', install)
            map.on('styledata', raiseOnStyle)
            installWhenReady()
          }),
          () =>
            Effect.sync(() => {
              unbind()
              map.off('style.load', install)
              map.off('styledata', raiseOnStyle)
              map.off('idle', install)
              clearHover()
              map.getCanvas().style.cursor = ''
              remove(config)
            }),
        )
        function raiseOnStyle() {
          raise()
        }
        yield* Stream.concat(Stream.succeed(initial), changes).pipe(
          Stream.switchMap(({ configuration }) =>
            configuration.themeDefaults ? SubscriptionRef.changes(theme) : Stream.empty,
          ),
          Stream.runForEach((nextTheme) =>
            Effect.sync(() => {
              currentTheme = nextTheme
              applyTheme()
            }),
          ),
          Effect.forkScoped,
        )
        yield* Stream.runForEach(changes, ({ configuration: next }) =>
          Effect.gen(function* () {
            const previous = config
            unbind()
            clearHover()
            config = next
            // A parent may replace the basemap in the same commit as new layer props.
            // style.load installs the latest complete configuration, never the stale one.
            if (!map.getSource(previous.sourceId) && !map.isStyleLoaded()) {
              installWhenReady()
              unbind = bind()
              return
            }
            if (
              previous.sourceId !== next.sourceId ||
              !equal(fixedSourceOptions(previous.source), fixedSourceOptions(next.source))
            ) {
              remove(previous)
              install()
            } else {
              for (const layer of previous.layers)
                if (
                  !next.layers.some((candidate) => candidate.id === layer.id) &&
                  map.getLayer(layer.id)
                )
                  map.removeLayer(layer.id)
              install()
              const source = map.getSource(next.sourceId)
              if (source instanceof libre.GeoJSONSource) {
                if (
                  next.source.data !== undefined &&
                  !equal(previous.source.data, next.source.data)
                )
                  yield* Effect.promise(() =>
                    source.setData(next.source.data ?? { type: 'FeatureCollection', features: [] }),
                  )
                if (
                  !equal(
                    [
                      previous.source.cluster,
                      previous.source.clusterRadius,
                      previous.source.clusterMaxZoom,
                    ],
                    [next.source.cluster, next.source.clusterRadius, next.source.clusterMaxZoom],
                  )
                )
                  yield* Effect.promise(() =>
                    source.setClusterOptions({
                      cluster: next.source.cluster ?? false,
                      clusterRadius: next.source.clusterRadius ?? 50,
                      clusterMaxZoom: next.source.clusterMaxZoom ?? 14,
                    }),
                  )
              }
              for (const layer of next.layers) {
                const old = previous.layers.find((candidate) => candidate.id === layer.id)
                if (!old || old.type !== layer.type) {
                  if (old && map.getLayer(layer.id)) {
                    map.removeLayer(layer.id)
                    map.addLayer(layer, before())
                  }
                  continue
                }
                patchPaint(map, layer.id, old.paint ?? {}, layer.paint ?? {})
                patchLayout(map, layer.id, old.layout ?? {}, layer.layout ?? {})
                const filter = 'filter' in layer ? layer.filter : undefined
                const formerFilter = 'filter' in old ? old.filter : undefined
                if (!equal(filter, formerFilter)) map.setFilter(layer.id, filter ?? null)
                if (!equal([old.minzoom, old.maxzoom], [layer.minzoom, layer.maxzoom]))
                  map.setLayerZoomRange(layer.id, layer.minzoom ?? 0, layer.maxzoom ?? 24)
              }
              if (previous.beforeId !== next.beforeId)
                for (const layer of next.layers)
                  if (map.getLayer(layer.id)) map.moveLayer(layer.id, before())
              raise(true)
              applyTheme()
            }
            unbind = bind()
          }),
        ).pipe(Effect.forkScoped)
      }),
    ).pipe(
      Stream.tap((event) =>
        Effect.gen(function* () {
          if (
            event.kind !== 'click' ||
            !config.cluster?.autoExpand ||
            event.layerId !== config.cluster.layerId
          )
            return
          const clusterId: unknown = event.feature?.properties?.cluster_id
          if (typeof clusterId !== 'number' || !Number.isFinite(clusterId)) return
          const { ready } = yield* MapSession
          const { map, libre } = yield* ready
          const source = map.getSource(config.sourceId)
          if (!(source instanceof libre.GeoJSONSource)) return
          const zoom = yield* Effect.promise(() => source.getClusterExpansionZoom(clusterId))
          const point =
            event.feature?.geometry.type === 'Point'
              ? event.feature.geometry.coordinates
              : undefined
          map.easeTo({
            center: [point?.[0] ?? event.longitude, point?.[1] ?? event.latitude],
            zoom,
          })
        }),
      ),
    )
  },
)

export function layerHost<Msg>(
  h: Html.H<Msg>,
  key: string,
  configuration: LayerConfiguration,
  events: LayerEvents<Msg> = {},
) {
  return h.span
    .key(key)
    .attr('hidden', '')
    .attr('data-mapcn-layer', key)
    .onMount(
      BindMapLayers({ configuration }).pipe(
        Mount.map((event) => {
          if (event.kind === 'click') return events.onClick?.(event) ?? Component.noop
          if (event.kind === 'mouseenter')
            return events.onMouseEnter?.(event) ?? events.onHover?.(event) ?? Component.noop
          if (event.kind === 'mouseleave')
            return events.onMouseLeave?.(event) ?? events.onHover?.(null) ?? Component.noop
          return events.onHover?.(event) ?? Component.noop
        }),
      ),
    )
}

type SourcedLayer = Exclude<LayerSpecification, { readonly type: 'background' | 'sky' }>
type WithoutSource<T> = T extends SourcedLayer
  ? Omit<T, 'id' | 'source'> & { readonly id?: string }
  : never

export interface MapLayerProps<Msg> extends LayerEvents<Msg> {
  readonly key: string
  readonly source: GeoJSONSourceSpecification
  readonly layer: WithoutSource<SourcedLayer>
  readonly beforeId?: string
  readonly interactive?: boolean
}

/** Escape hatch for documented MapLibre expressions/layer types, including heatmaps. */
export function MapLayer<Msg>(h: Html.H<Msg>, props: MapLayerProps<Msg>) {
  const sourceId = `mapcn-source-${props.key}`
  const layer: LayerSpecification = {
    ...props.layer,
    id: props.layer.id ?? `mapcn-layer-${props.key}`,
    source: sourceId,
  }
  return layerHost(
    h,
    props.key,
    {
      sourceId,
      source: props.source,
      layers: [layer],
      interactive: props.interactive ?? false,
      hover: false,
      raise: false,
      eventLayers: [layer.id],
      ...(props.beforeId === undefined ? {} : { beforeId: props.beforeId }),
    },
    props,
  )
}
