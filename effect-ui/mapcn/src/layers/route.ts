import type { View } from '@effect/ui'
import type { Html } from '@effect/ui/html'
import type { Feature, LineString } from 'geojson'
import type { LineLayerSpecification } from 'maplibre-gl'
import { MapMarker, type MapMarkerOptions } from '../overlays/index.js'
import type { LngLat } from '../runtime.js'
import {
  measureRoute,
  pointAtFraction,
  sliceAtFraction,
  type RouteAnchor,
  type RouteMeasure,
} from './geometry.js'
import { layerHost, type LayerEvents } from './resource.js'

export interface RouteLineStyle {
  readonly color?: string
  readonly width?: number
  readonly opacity?: number
  readonly dashArray?: readonly [number, number]
}

export interface MeasuredRoute extends RouteLineStyle {
  readonly id: string
  readonly coordinates: ReadonlyArray<LngLat>
  readonly measure: RouteMeasure
  readonly traveled: ReadonlyArray<LngLat>
  readonly progress: number | undefined
  readonly beforeId: string | undefined
  readonly active: boolean
  readonly pointAt: (anchor: RouteAnchor) => LngLat | null
}

export interface MapRouteProps<Msg, R = never> extends RouteLineStyle, LayerEvents<Msg> {
  readonly key: string
  readonly id?: string
  readonly coordinates: ReadonlyArray<LngLat>
  readonly progress?: number
  readonly active?: boolean
  readonly activeColor?: string
  readonly activeWidth?: number
  readonly activeOpacity?: number
  readonly activeDashArray?: readonly [number, number]
  readonly interactive?: boolean
  readonly beforeId?: string
  readonly children?: (route: MeasuredRoute) => View.Children<Msg, R>
}

/** A pure route value can also be shared by sibling progress/marker components. */
export function measuredRoute(
  props: Pick<
    MapRouteProps<never>,
    | 'key'
    | 'id'
    | 'coordinates'
    | 'progress'
    | 'active'
    | 'activeColor'
    | 'activeWidth'
    | 'activeOpacity'
    | 'activeDashArray'
    | 'beforeId'
    | keyof RouteLineStyle
  >,
): MeasuredRoute {
  const measure = measureRoute(props.coordinates)
  const active = props.active ?? false
  const dashArray = active ? (props.activeDashArray ?? props.dashArray) : props.dashArray
  return {
    id: props.id ?? props.key,
    coordinates: props.coordinates,
    measure,
    progress: props.progress,
    traveled:
      props.progress === undefined
        ? []
        : sliceAtFraction(props.coordinates, measure, props.progress),
    color: active ? (props.activeColor ?? props.color ?? '#4285F4') : (props.color ?? '#4285F4'),
    width: active ? (props.activeWidth ?? props.width ?? 3) : (props.width ?? 3),
    opacity: active ? (props.activeOpacity ?? props.opacity ?? 0.8) : (props.opacity ?? 0.8),
    ...(dashArray === undefined ? {} : { dashArray }),
    beforeId: props.beforeId,
    active,
    pointAt: (at) =>
      at === 'start'
        ? (props.coordinates[0] ?? null)
        : at === 'end'
          ? (props.coordinates.at(-1) ?? null)
          : at === 'progress'
            ? props.progress === undefined
              ? null
              : pointAtFraction(props.coordinates, measure, props.progress)
            : pointAtFraction(props.coordinates, measure, at),
  }
}

function lineData(coordinates: ReadonlyArray<LngLat>): Feature<LineString> {
  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'LineString',
      coordinates: coordinates.length < 2 ? [] : coordinates.map(([x, y]) => [x, y]),
    },
  }
}

function routeLayer<Msg>(
  h: Html.H<Msg>,
  key: string,
  route: MeasuredRoute,
  coordinates: ReadonlyArray<LngLat>,
  style: RouteLineStyle,
  events: LayerEvents<Msg>,
  interactive: boolean,
  suffix: string,
) {
  const sourceId = `route${suffix}-source-${route.id}`
  const layer: LineLayerSpecification = {
    id: `route${suffix}-layer-${route.id}`,
    type: 'line',
    source: sourceId,
    layout: { 'line-join': 'round', 'line-cap': 'round' },
    paint: {
      'line-color': style.color ?? route.color ?? '#4285F4',
      'line-width': style.width ?? route.width ?? 3,
      'line-opacity': style.opacity ?? route.opacity ?? 0.8,
      ...(style.dashArray === undefined ? {} : { 'line-dasharray': [...style.dashArray] }),
    },
  }
  return layerHost(
    h,
    key,
    {
      sourceId,
      source: { type: 'geojson', data: lineData(coordinates) },
      layers: [layer],
      interactive,
      hover: false,
      raise: route.active,
      eventLayers: [layer.id],
      ...(route.beforeId === undefined ? {} : { beforeId: route.beforeId }),
    },
    events,
  )
}

export function MapRoute<Msg, R = never>(h: Html.H<Msg>, props: MapRouteProps<Msg, R>) {
  const route = measuredRoute(props)
  return h.span
    .key(props.key)
    .style({ display: 'contents' })
    .children(
      routeLayer(
        h,
        `${props.key}:base`,
        route,
        route.coordinates,
        route,
        props,
        props.interactive ?? true,
        '',
      ),
      props.children?.(route),
    )
}

export interface RouteProgressProps extends RouteLineStyle {
  readonly key: string
  readonly route: MeasuredRoute
}

/** Adds only the traveled overlay; never adds another base route. */
export function RouteProgress<Msg>(h: Html.H<Msg>, props: RouteProgressProps) {
  return routeLayer(h, props.key, props.route, props.route.traveled, props, {}, false, '-progress')
}

export interface RouteMarkerProps<Msg, R = never> extends Omit<
  MapMarkerOptions<Msg, R>,
  'longitude' | 'latitude'
> {
  readonly route: MeasuredRoute
  readonly at: RouteAnchor
}

export function RouteMarker<Msg, R = never>(h: Html.H<Msg>, props: RouteMarkerProps<Msg, R>) {
  const point = props.route.pointAt(props.at)
  return point ? MapMarker(h, { ...props, longitude: point[0], latitude: point[1] }) : null
}
