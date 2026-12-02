import type { Component } from '@effect/ui'
import type { Html } from '@effect/ui/html'
import type { GeoJSON } from 'geojson'
import type {
  CircleLayerSpecification,
  FillLayerSpecification,
  LineLayerSpecification,
} from 'maplibre-gl'
import { layerHost, type MapLayerEvent } from './resource.js'

export type MapGeoJSONData = GeoJSON | string
export type MapFillPaint = NonNullable<FillLayerSpecification['paint']>
export type MapLinePaint = NonNullable<LineLayerSpecification['paint']>
export type MapCirclePaint = NonNullable<CircleLayerSpecification['paint']>
export type MapGeoJSONEvent = MapLayerEvent

export interface MapGeoJSONProps<Msg> {
  readonly key: string
  readonly id?: string
  readonly data: MapGeoJSONData
  readonly promoteId?: string
  readonly fillPaint?: MapFillPaint | false
  readonly linePaint?: MapLinePaint | false
  readonly circlePaint?: MapCirclePaint | false
  readonly fillHoverPaint?: MapFillPaint
  readonly theme?: 'light' | 'dark'
  readonly interactive?: boolean
  readonly beforeId?: string
  readonly onClick?: (event: MapGeoJSONEvent) => Msg | Component.Noop
  readonly onHover?: (event: MapGeoJSONEvent | null) => Msg | Component.Noop
  /** Convenience color aliases; explicit paint wins. */
  readonly fillColor?: string
  readonly fillOpacity?: number
  readonly lineColor?: string
  readonly lineWidth?: number
  readonly lineOpacity?: number
  readonly circleColor?: string
  readonly circleRadius?: number
  readonly circleOpacity?: number
}

/** Values are validated as complete style expressions at the native Mount boundary. */
export function mergeHoverPaint<T extends object>(paint: T, hover: Partial<T> | undefined): T {
  const merged = { ...paint }
  if (hover)
    for (const key of Object.keys(hover)) {
      const active: unknown = Reflect.get(hover, key)
      const inactive: unknown = Reflect.get(paint, key)
      if (active !== undefined)
        Reflect.set(
          merged,
          key,
          inactive === undefined
            ? active
            : ['case', ['boolean', ['feature-state', 'hover'], false], active, inactive],
        )
    }
  return merged
}

export function MapGeoJSON<Msg>(h: Html.H<Msg>, props: MapGeoJSONProps<Msg>) {
  const id = props.id ?? props.key
  const sourceId = `geojson-source-${id}`
  const dark = props.theme === 'dark'
  const fill: FillLayerSpecification = {
    id: `geojson-fill-${id}`,
    type: 'fill',
    source: sourceId,
    paint: mergeHoverPaint<MapFillPaint>(
      {
        'fill-color': props.fillColor ?? (dark ? '#404040' : '#d4d4d4'),
        ...(props.fillOpacity === undefined ? {} : { 'fill-opacity': props.fillOpacity }),
        ...props.fillPaint,
      },
      props.fillHoverPaint,
    ),
  }
  const line: LineLayerSpecification = {
    id: `geojson-line-${id}`,
    type: 'line',
    source: sourceId,
    paint: {
      'line-color': props.lineColor ?? (dark ? '#171717' : '#ffffff'),
      'line-width': props.lineWidth ?? 0.5,
      ...(props.lineOpacity === undefined ? {} : { 'line-opacity': props.lineOpacity }),
      ...props.linePaint,
    },
  }
  const circle: CircleLayerSpecification = {
    id: `geojson-circle-${id}`,
    type: 'circle',
    source: sourceId,
    paint: {
      'circle-color': props.circleColor ?? '#4285F4',
      'circle-radius': props.circleRadius ?? 5,
      'circle-opacity': props.circleOpacity ?? 1,
      ...props.circlePaint,
    },
  }
  const showCircle =
    props.circlePaint !== false &&
    (props.circlePaint !== undefined ||
      props.circleColor !== undefined ||
      props.circleRadius !== undefined)
  const layers = [
    ...(props.fillPaint === false ? [] : [fill]),
    ...(props.linePaint === false ? [] : [line]),
    ...(showCircle ? [circle] : []),
  ]
  return layerHost(
    h,
    props.key,
    {
      sourceId,
      source: {
        type: 'geojson',
        data: props.data,
        ...(props.promoteId === undefined ? {} : { promoteId: props.promoteId }),
      },
      layers,
      interactive: props.interactive ?? false,
      hover: props.fillHoverPaint !== undefined,
      raise: false,
      eventLayers:
        props.fillPaint !== false
          ? [fill.id]
          : showCircle
            ? [circle.id]
            : props.linePaint !== false
              ? [line.id]
              : [],
      ...(props.theme !== undefined
        ? {}
        : {
            themeDefaults: {
              ...(props.fillPaint === false ||
              props.fillColor !== undefined ||
              (props.fillPaint && props.fillPaint['fill-color'] !== undefined)
                ? {}
                : { fillLayerId: fill.id }),
              ...(props.linePaint === false ||
              props.lineColor !== undefined ||
              (props.linePaint && props.linePaint['line-color'] !== undefined)
                ? {}
                : { lineLayerId: line.id }),
            },
          }),
      ...(props.beforeId === undefined ? {} : { beforeId: props.beforeId }),
    },
    props,
  )
}
