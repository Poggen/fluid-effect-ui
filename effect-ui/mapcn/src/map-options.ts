import { latest, validate } from '@maplibre/maplibre-gl-style-spec'
import { Schema } from 'effect'
import type * as MapLibre from 'maplibre-gl'
import { LngLat } from './runtime'

export const MapTheme = Schema.Literals(['light', 'dark'])
export const MapPresentation = Schema.Struct({
  theme: Schema.optionalKey(MapTheme),
  workerUrl: Schema.optionalKey(Schema.String),
})

const isStyle = (value: unknown): value is MapLibre.StyleSpecification =>
  typeof value === 'object' &&
  value !== null &&
  'version' in value &&
  value.version === 8 &&
  'sources' in value &&
  'layers' in value &&
  Array.isArray(value.layers) &&
  validate({ key: '', value, valueSpec: latest.$root, styleSpec: latest, style: value }).length ===
    0

const MapStyleOption = Schema.Union([Schema.NonEmptyString, Schema.declare(isStyle)])
export type MapStyleOption = typeof MapStyleOption.Type
const MapStyles = Schema.Struct({
  light: Schema.optionalKey(MapStyleOption),
  dark: Schema.optionalKey(MapStyleOption),
})
const Camera = {
  center: LngLat,
  zoom: Schema.Finite,
  bearing: Schema.Finite,
  pitch: Schema.Finite,
}
export const MapViewport = Schema.Struct(Camera)
export type MapViewport = typeof MapViewport.Type
const PartialViewport = Schema.Struct({
  center: Schema.optionalKey(Camera.center),
  zoom: Schema.optionalKey(Camera.zoom),
  bearing: Schema.optionalKey(Camera.bearing),
  pitch: Schema.optionalKey(Camera.pitch),
})

export const MapConfiguration = Schema.Struct({
  ...MapPresentation.fields,
  ...PartialViewport.fields,
  ariaLabel: Schema.optionalKey(Schema.String),
  viewport: Schema.optionalKey(PartialViewport),
  cameraTransition: Schema.optionalKey(Schema.Literals(['jump', 'fly'])),
  styles: Schema.optionalKey(MapStyles),
  blank: Schema.optionalKey(Schema.Boolean),
  projection: Schema.optionalKey(Schema.Struct({ type: Schema.Literals(['mercator', 'globe']) })),
  interactive: Schema.optionalKey(Schema.Boolean),
  scrollZoom: Schema.optionalKey(Schema.Boolean),
  dragPan: Schema.optionalKey(Schema.Boolean),
  dragRotate: Schema.optionalKey(Schema.Boolean),
  doubleClickZoom: Schema.optionalKey(Schema.Boolean),
  touchZoomRotate: Schema.optionalKey(Schema.Boolean),
  keyboard: Schema.optionalKey(Schema.Boolean),
  boxZoom: Schema.optionalKey(Schema.Boolean),
  minZoom: Schema.optionalKey(Schema.Finite),
  maxZoom: Schema.optionalKey(Schema.Finite),
  minPitch: Schema.optionalKey(Schema.Finite),
  maxPitch: Schema.optionalKey(Schema.Finite),
  maxBounds: Schema.optionalKey(Schema.Tuple([LngLat, LngLat])),
  attributionControl: Schema.optionalKey(
    Schema.Union([
      Schema.Literal(false),
      Schema.Struct({
        compact: Schema.optionalKey(Schema.Boolean),
        customAttribution: Schema.optionalKey(
          Schema.Union([Schema.String, Schema.Array(Schema.String)]),
        ),
      }),
    ]),
  ),
  renderWorldCopies: Schema.optionalKey(Schema.Boolean),
})
export type MapConfiguration = typeof MapConfiguration.Type

const defaultStyles = {
  dark: 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json',
  light: 'https://basemaps.cartocdn.com/gl/positron-gl-style/style.json',
}

const blankStyle = (projection: MapConfiguration['projection']): MapLibre.StyleSpecification => ({
  version: 8,
  sources: {},
  layers: [
    {
      id: 'background',
      type: 'background',
      paint: {
        'background-color':
          projection?.type === 'globe' ? 'rgba(128, 128, 128, 0.12)' : 'transparent',
      },
    },
  ],
  ...(projection === undefined ? {} : { projection }),
})

export const resolveStyle = (
  configuration: MapConfiguration,
  theme: typeof MapTheme.Type,
): MapStyleOption =>
  configuration.styles !== undefined
    ? (configuration.styles[theme] ?? defaultStyles[theme])
    : configuration.blank === true
      ? blankStyle(configuration.projection)
      : defaultStyles[theme]

export const coordinate = ([longitude, latitude]: typeof LngLat.Type): [number, number] => [
  longitude,
  latitude,
]

export const cameraOptions = (viewport: typeof PartialViewport.Type): MapLibre.JumpToOptions => {
  const { center, zoom, bearing, pitch } = viewport
  return {
    ...(center === undefined ? {} : { center: coordinate(center) }),
    ...(zoom === undefined ? {} : { zoom }),
    ...(bearing === undefined ? {} : { bearing }),
    ...(pitch === undefined ? {} : { pitch }),
  }
}
