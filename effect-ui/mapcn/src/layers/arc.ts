import { Component } from '@effect/ui'
import type { Html } from '@effect/ui/html'
import type { FeatureCollection, LineString } from 'geojson'
import type { LineLayerSpecification } from 'maplibre-gl'
import type { LngLat } from '../runtime.js'
import { buildArcCoordinates } from './geometry.js'
import { mergeHoverPaint, type MapLinePaint } from './geojson.js'
import { layerHost, type MapLayerEvent } from './resource.js'

export interface MapArcDatum {
  readonly id: string | number
  readonly from: LngLat
  readonly to: LngLat
}
export interface MapArcEvent<T extends MapArcDatum = MapArcDatum> {
  readonly arc: T
  readonly longitude: number
  readonly latitude: number
  readonly originalEvent: MapLayerEvent['originalEvent']
}
export interface MapArcProps<Msg, T extends MapArcDatum = MapArcDatum> {
  readonly key: string
  readonly id?: string
  readonly data: ReadonlyArray<T>
  readonly curvature?: number
  readonly samples?: number
  readonly paint?: MapLinePaint
  readonly layout?: LineLayerSpecification['layout']
  readonly hoverPaint?: MapLinePaint
  readonly interactive?: boolean
  readonly beforeId?: string
  readonly onClick?: (event: MapArcEvent<T>) => Msg | Component.Noop
  readonly onHover?: (event: MapArcEvent<T> | null) => Msg | Component.Noop
}

export function MapArc<Msg, T extends MapArcDatum>(h: Html.H<Msg>, props: MapArcProps<Msg, T>) {
  const id = props.id ?? props.key
  const sourceId = `arc-source-${id}`
  const data: FeatureCollection<LineString> = {
    type: 'FeatureCollection',
    features: props.data.map((arc) => {
      const { from, to, ...properties } = arc
      return {
        type: 'Feature',
        id: arc.id,
        properties,
        geometry: {
          type: 'LineString',
          coordinates: buildArcCoordinates(from, to, props.curvature, props.samples).map(
            ([x, y]) => [x, y],
          ),
        },
      }
    }),
  }
  const hitWidth = typeof props.paint?.['line-width'] === 'number' ? props.paint['line-width'] : 12
  const hit: LineLayerSpecification = {
    id: `arc-hit-layer-${id}`,
    type: 'line',
    source: sourceId,
    layout: { 'line-join': 'round', 'line-cap': 'round' },
    paint: {
      'line-color': 'rgba(0,0,0,0)',
      'line-opacity': 1,
      'line-width': Math.max(12, hitWidth + 6),
    },
  }
  const line: LineLayerSpecification = {
    id: `arc-layer-${id}`,
    type: 'line',
    source: sourceId,
    layout: { 'line-join': 'round', 'line-cap': 'round', ...props.layout },
    paint: mergeHoverPaint<MapLinePaint>(
      { 'line-color': '#4285F4', 'line-width': 2, 'line-opacity': 0.85, ...props.paint },
      props.hoverPaint,
    ),
  }
  const payload = (event: MapLayerEvent): MapArcEvent<T> | undefined => {
    const arc = props.data.find(
      (datum) => datum.id === event.feature?.id || datum.id === event.feature?.properties?.id,
    )
    return arc
      ? {
          arc,
          longitude: event.longitude,
          latitude: event.latitude,
          originalEvent: event.originalEvent,
        }
      : undefined
  }
  return layerHost(
    h,
    props.key,
    {
      sourceId,
      source: { type: 'geojson', data, promoteId: 'id' },
      layers: [hit, line],
      interactive: props.interactive ?? true,
      hover: props.hoverPaint !== undefined,
      raise: false,
      eventLayers: [hit.id],
      ...(props.beforeId === undefined ? {} : { beforeId: props.beforeId }),
    },
    {
      onClick: (event) => {
        const value = payload(event)
        return value ? (props.onClick?.(value) ?? Component.noop) : Component.noop
      },
      onHover: (event) =>
        props.onHover?.(event ? (payload(event) ?? null) : null) ?? Component.noop,
    },
  )
}
