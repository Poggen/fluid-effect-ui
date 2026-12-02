import { expect, test } from 'bun:test'
import { UiSchema } from '@effect/ui'
import { Html, HtmlServer } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { provideMap } from '../map.js'
import { MapGeoJSON } from './geojson.js'
import { MapRoute, RouteProgress, RouteMarker } from './route.js'
import { MapArc } from './arc.js'
import { MapClusterLayer } from './cluster.js'
import { LayerConfigurationSchema, type LayerConfiguration } from './resource.js'

test('foreign expressions validate at the mount boundary rather than bypassing types', () => {
  const valid: LayerConfiguration = {
    sourceId: 'data',
    source: { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
    layers: [
      {
        id: 'points',
        type: 'circle',
        source: 'data',
        paint: {
          'circle-color': ['case', ['has', 'selected'], '#ff0000', '#0000ff'],
          'circle-radius': ['interpolate', ['linear'], ['zoom'], 0, 2, 20, 12],
        },
      },
    ],
    interactive: true,
    hover: false,
    raise: false,
    eventLayers: ['points'],
  }
  expect(Schema.is(LayerConfigurationSchema)(valid)).toBe(true)
  expect(
    Schema.is(LayerConfigurationSchema)({
      ...valid,
      layers: [
        { id: 'points', type: 'circle', source: 'data', paint: { 'circle-radius': 'large' } },
      ],
    }),
  ).toBe(false)
  expect(
    Schema.is(LayerConfigurationSchema)({
      ...valid,
      layers: [{ id: 'points', type: 'heatmap', source: 'missing' }],
    }),
  ).toBe(false)
  expect(Schema.is(LayerConfigurationSchema)({ ...valid, eventLayers: ['absent'] })).toBe(false)
})

const Message = UiSchema.TaggedEnum({ Ignored: {} })
const SSR = provideMap(
  Html.component({
    name: 'MapcnLayersSSR',
    props: Schema.Struct({}),
    model: Schema.Struct({}),
    message: Message,
  }).make({
    init: () => ({}),
    update: { Ignored: ($) => $.model },
    view: (h) =>
      h.div.children(
        MapGeoJSON(h, { key: 'regions', data: { type: 'FeatureCollection', features: [] } }),
        MapRoute(h, {
          key: 'route',
          coordinates: [
            [11.97, 57.7],
            [12.1, 57.75],
          ],
          progress: 0.5,
          children: (route) => [
            RouteProgress(h, { key: 'progress', route, color: '#000' }),
            RouteMarker(h, { key: 'vehicle', route, at: 'progress', label: 'Vehicle position' }),
          ],
        }),
        MapArc(h, { key: 'arcs', data: [{ id: 'flight', from: [10, 50], to: [12, 57] }] }),
        MapClusterLayer(h, { key: 'stations', data: { type: 'FeatureCollection', features: [] } }),
      ),
  }),
)

test('all geographic layers and route markers server render without a DOM renderer', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(SSR, {})
      expect(html).toContain('Vehicle position')
      expect(html).not.toContain('<canvas')
      expect(html).not.toContain('maplibregl-canvas')
    }),
  ))
