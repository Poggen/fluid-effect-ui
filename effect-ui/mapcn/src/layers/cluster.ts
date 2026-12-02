import { Component } from '@effect/ui'
import type { Html } from '@effect/ui/html'
import type { Feature, FeatureCollection, GeoJsonProperties, Point } from 'geojson'
import type { CircleLayerSpecification, SymbolLayerSpecification } from 'maplibre-gl'
import type { LngLat } from '../runtime.js'
import { layerHost, type MapLayerEvent } from './resource.js'

export interface MapClusterLayerProps<Msg> {
  readonly key: string
  readonly data: string | FeatureCollection<Point>
  readonly clusterMaxZoom?: number
  readonly clusterRadius?: number
  readonly clusterColors?: readonly [string, string, string]
  readonly clusterThresholds?: readonly [number, number]
  readonly pointColor?: string
  readonly beforeId?: string
  readonly onPointClick?: (
    feature: Feature<Point, GeoJsonProperties>,
    coordinates: LngLat,
  ) => Msg | Component.Noop
  readonly onClusterClick?: (
    clusterId: number,
    coordinates: LngLat,
    pointCount: number,
  ) => Msg | Component.Noop
}

function pointCoordinates(event: MapLayerEvent): LngLat | undefined {
  if (event.feature?.geometry.type !== 'Point') return undefined
  const [x, y] = event.feature.geometry.coordinates
  if (x === undefined || y === undefined || !Number.isFinite(x) || !Number.isFinite(y))
    return undefined
  let longitude = x
  while (Math.abs(event.longitude - longitude) > 180)
    longitude += event.longitude > longitude ? 360 : -360
  return [longitude, y]
}

export function MapClusterLayer<Msg>(h: Html.H<Msg>, props: MapClusterLayerProps<Msg>) {
  const sourceId = `cluster-source-${props.key}`
  const colors = props.clusterColors ?? ['#3b82f6', '#1d4ed8', '#1e3a8a']
  const thresholds = props.clusterThresholds ?? [100, 750]
  const cluster: CircleLayerSpecification = {
    id: `clusters-${props.key}`,
    type: 'circle',
    source: sourceId,
    filter: ['has', 'point_count'],
    paint: {
      'circle-color': [
        'step',
        ['get', 'point_count'],
        colors[0] ?? '#3b82f6',
        thresholds[0] ?? 100,
        colors[1] ?? '#1d4ed8',
        thresholds[1] ?? 750,
        colors[2] ?? '#1e3a8a',
      ],
      'circle-radius': [
        'step',
        ['get', 'point_count'],
        20,
        thresholds[0] ?? 100,
        30,
        thresholds[1] ?? 750,
        40,
      ],
      'circle-stroke-width': 0.75,
      'circle-stroke-color': '#fff',
      'circle-opacity': 0.85,
    },
  }
  const count: SymbolLayerSpecification = {
    id: `cluster-count-${props.key}`,
    type: 'symbol',
    source: sourceId,
    filter: ['has', 'point_count'],
    layout: {
      'text-field': '{point_count_abbreviated}',
      'text-font': ['Open Sans Semibold'],
      'text-size': 12,
    },
    paint: { 'text-color': '#fff' },
  }
  const point: CircleLayerSpecification = {
    id: `unclustered-point-${props.key}`,
    type: 'circle',
    source: sourceId,
    filter: ['!', ['has', 'point_count']],
    paint: {
      'circle-color': props.pointColor ?? '#3b82f6',
      'circle-radius': 5,
      'circle-stroke-width': 2,
      'circle-stroke-color': '#fff',
    },
  }
  return layerHost(
    h,
    props.key,
    {
      sourceId,
      source: {
        type: 'geojson',
        data: props.data,
        cluster: true,
        clusterRadius: props.clusterRadius ?? 50,
        clusterMaxZoom: props.clusterMaxZoom ?? 14,
      },
      layers: [cluster, count, point],
      interactive: true,
      hover: false,
      raise: false,
      eventLayers: [cluster.id, point.id],
      cluster: { layerId: cluster.id, autoExpand: props.onClusterClick === undefined },
      ...(props.beforeId === undefined ? {} : { beforeId: props.beforeId }),
    },
    {
      onClick: (event) => {
        const coordinates = pointCoordinates(event)
        const feature = event.feature
        if (!coordinates || !feature) return Component.noop
        if (event.layerId === cluster.id) {
          const id: unknown = feature.properties?.cluster_id
          const total: unknown = feature.properties?.point_count
          return typeof id === 'number' && typeof total === 'number'
            ? (props.onClusterClick?.(id, coordinates, total) ?? Component.noop)
            : Component.noop
        }
        return feature.geometry.type === 'Point'
          ? (props.onPointClick?.(
              {
                type: 'Feature',
                properties: feature.properties,
                geometry: feature.geometry,
                ...(feature.id === undefined ? {} : { id: feature.id }),
              },
              coordinates,
            ) ?? Component.noop)
          : Component.noop
      },
    },
  )
}
