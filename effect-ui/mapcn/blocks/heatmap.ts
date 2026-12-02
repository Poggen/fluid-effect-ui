/* @license Derived from mapcn. MIT. See ../LICENSE. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Card, CardContent, CardHeader, CardTitle } from '@effect-ui-visuals/fluid/card'
import { Map, MapPresentation, provideMap } from '../src/map.js'
import { MapLayer } from '../src/layers/index.js'
import { MapControls } from '../src/overlays/index.js'

/** This is the original pinned MapLibre documentation sample, not a live earthquake feed. */
const EARTHQUAKES = 'https://maplibre.org/maplibre-gl-js/docs/assets/earthquakes.geojson'
const colors = ['#fff7bc', '#fee391', '#fec44f', '#fe9929', '#d7301f']
const source = {
  type: 'geojson',
  data: EARTHQUAKES,
  attribution: 'Earthquake sample via MapLibre',
} as const

const HeatmapOwner = Html.component({
  name: 'MapcnHeatmap',
  props: MapPresentation,
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({ Noop: {} }),
}).make({
  init: () => ({}),
  update: { Noop: ($) => $.model },
  view: (h) =>
    h.section
      .attr('aria-label', 'Global earthquake density')
      .class(
        'relative h-[44rem] min-h-[32rem] overflow-hidden rounded-xl border border-border/50 bg-card',
      )
      .children(
        Map(h, {
          key: 'earthquakes',
          ariaLabel: 'Global earthquakes heatmap. Zoom in to show individual magnitude circles.',
          center: [-113, 43],
          zoom: 3.2,
          projection: { type: 'globe' },
          pitch: 24,
          minZoom: 1.2,
          maxZoom: 8,
          ...h.props,
          children: [
            MapLayer(h, {
              key: 'earthquake-density',
              source,
              layer: {
                type: 'heatmap',
                maxzoom: 6,
                paint: {
                  'heatmap-weight': ['interpolate', ['linear'], ['get', 'mag'], 0, 0, 6, 0.8],
                  'heatmap-intensity': ['interpolate', ['linear'], ['zoom'], 0, 0.55, 6, 1.25],
                  'heatmap-color': [
                    'interpolate',
                    ['linear'],
                    ['heatmap-density'],
                    0,
                    'rgba(59,130,246,0)',
                    0.15,
                    '#fff7bc',
                    0.35,
                    '#fee391',
                    0.55,
                    '#fec44f',
                    0.75,
                    '#fe9929',
                    1,
                    '#d7301f',
                  ],
                  'heatmap-radius': ['interpolate', ['linear'], ['zoom'], 0, 8, 6, 34],
                  'heatmap-opacity': ['interpolate', ['linear'], ['zoom'], 4.5, 0.75, 6.5, 0.08],
                },
              },
            }),
            MapLayer(h, {
              key: 'earthquake-points',
              source,
              layer: {
                type: 'circle',
                minzoom: 4.5,
                paint: {
                  'circle-radius': ['interpolate', ['linear'], ['get', 'mag'], 1, 3, 6, 10],
                  'circle-color': [
                    'interpolate',
                    ['linear'],
                    ['get', 'mag'],
                    1,
                    '#fee391',
                    2.5,
                    '#fec44f',
                    4,
                    '#fe9929',
                    6,
                    '#d7301f',
                  ],
                  'circle-stroke-width': 1,
                  'circle-stroke-color': 'rgba(255,255,255,0.8)',
                  'circle-opacity': ['interpolate', ['linear'], ['zoom'], 4.5, 0, 6.5, 0.7],
                },
              },
            }),
            MapControls(h, { key: 'controls', showCompass: true }),
          ],
        }),
        Card(h, {
          size: 'compact',
          className:
            'absolute left-4 top-4 z-10 w-[min(18rem,calc(100%_-_5rem))] border border-border/60 bg-card/95 backdrop-blur-sm',
          children: (context) => [
            CardHeader(h, {
              ...context,
              children: [CardTitle(h, { ...context, children: ['Global Earthquakes Heatmap'] })],
            }),
            CardContent(h, {
              ...context,
              children: [
                h.div
                  .attr('aria-hidden', 'true')
                  .class('h-2 rounded-full')
                  .style({ backgroundImage: `linear-gradient(to right, ${colors.join(', ')})` }),
                h.div
                  .class('mt-1.5 flex justify-between text-[10px] text-muted-foreground')
                  .children(h.span.children('Low'), h.span.children('High')),
                h.p
                  .class('mt-2 text-[11px] text-muted-foreground')
                  .children('Magnitude-weighted density. Zoom in for individual earthquakes.'),
                h.a
                  .attrs({ href: EARTHQUAKES, target: '_blank', rel: 'noreferrer' })
                  .class(
                    'mt-1 inline-block text-[10px] text-muted-foreground underline underline-offset-2',
                  )
                  .children('MapLibre sample data'),
              ],
            }),
          ],
        }),
      ),
})

export const Heatmap = provideMap(HeatmapOwner)
