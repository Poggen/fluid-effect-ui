/* @license Derived from mapcn. MIT. See ../LICENSE. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import type { ExpressionSpecification } from 'maplibre-gl'
import { Card, CardContent, CardHeader, CardTitle } from '@effect-ui-visuals/fluid/card'
import { Map, MapPresentation, provideMap } from '../src/map.js'
import { MapGeoJSON, type MapGeoJSONEvent } from '../src/layers/index.js'
import { MapControls, MapPopup } from '../src/overlays/index.js'
import { mapConfig, visitorsByCountry, type Theme } from './world/country-data.js'
import { WORLD_GEOJSON, number } from './world/presentation.js'

const Hover = Schema.Struct({
  name: Schema.String,
  visitors: Schema.Finite,
  longitude: Schema.Finite,
  latitude: Schema.Finite,
})
const Message = UiSchema.TaggedEnum({ Hovered: Hover.fields, Cleared: {} })

// Read NAME_LONG directly in the native source: no client-side world-data fetch or copied geometry.
const visitorExpression: ExpressionSpecification = [
  'coalesce',
  ['get', ['get', 'NAME_LONG'], ['literal', visitorsByCountry]],
  0,
]
function colorExpression(theme: Theme): ExpressionSpecification {
  const { base, ramp } = mapConfig.colors[theme]
  return [
    'interpolate',
    ['linear'],
    visitorExpression,
    0,
    base,
    25,
    ramp[0],
    50,
    ramp[1],
    75,
    ramp[2],
    100,
    ramp[3],
  ]
}
function hovered(event: MapGeoJSONEvent | null) {
  const name: unknown = event?.feature?.properties?.NAME_LONG
  const visitors = typeof name === 'string' ? (visitorsByCountry[name] ?? 0) : 0
  return event && typeof name === 'string' && visitors > 0
    ? Message.Hovered({ name, visitors, longitude: event.longitude, latitude: event.latitude })
    : Message.Cleared()
}

const ChoroplethOwner = Html.component({
  name: 'MapcnChoropleth',
  props: MapPresentation,
  model: Schema.Struct({ hover: Schema.NullOr(Hover) }),
  message: Message,
  restore: false,
}).make({
  init: () => ({ hover: null }),
  update: {
    Hovered: ($, { name, visitors, longitude, latitude }) =>
      $.evolve({ hover: { name, visitors, longitude, latitude } }),
    Cleared: ($) => $.evolve({ hover: null }),
  },
  view: (h, model) => {
    const theme = h.props.theme === 'dark' ? 'dark' : 'light'
    const colors = mapConfig.colors[theme]
    return h.section
      .attr('aria-label', 'Visitors by country choropleth')
      .class(
        'relative h-[44rem] min-h-[32rem] overflow-hidden rounded-xl border border-border/50 bg-card',
      )
      .children(
        Map(h, {
          key: 'visitors',
          ariaLabel: 'Visitors by country. Hover or click a shaded country for visitor count.',
          blank: true,
          ...h.props,
          center: mapConfig.view.center,
          zoom: mapConfig.view.zoom,
          minZoom: mapConfig.view.minZoom,
          maxZoom: mapConfig.view.maxZoom,
          scrollZoom: false,
          dragRotate: false,
          children: [
            MapGeoJSON(h, {
              key: 'countries',
              data: WORLD_GEOJSON,
              promoteId: 'NAME_LONG',
              interactive: true,
              fillPaint: { 'fill-color': colorExpression(theme), 'fill-opacity': 0.92 },
              fillHoverPaint: {
                'fill-color': ['case', ['>', visitorExpression, 0], colors.hover, colors.base],
              },
              lineColor: theme === 'dark' ? '#171717' : '#ffffff',
              lineWidth: 0.5,
              onHover: hovered,
              onClick: hovered,
            }),
            MapControls(h, { key: 'controls' }),
            ...(model.hover
              ? [
                  MapPopup(h, {
                    key: 'country-detail',
                    longitude: model.hover.longitude,
                    latitude: model.hover.latitude,
                    title: model.hover.name,
                    label: `${model.hover.name} visitor count`,
                    className: 'pointer-events-none',
                    children: [
                      h.p.class('text-xs font-medium').children(model.hover.name),
                      h.div
                        .class('mt-1 flex items-center justify-between gap-6 text-xs')
                        .children(
                          h.span.class('text-muted-foreground').children('Visitors'),
                          h.span
                            .class('font-semibold tabular-nums')
                            .children(number(model.hover.visitors)),
                        ),
                    ],
                  }),
                ]
              : []),
          ],
        }),
        Card(h, {
          size: 'compact',
          className:
            'absolute bottom-4 left-4 z-10 w-52 border border-border/60 bg-card/95 backdrop-blur-sm',
          children: (context) => [
            CardHeader(h, {
              ...context,
              children: [CardTitle(h, { ...context, children: ['Visitors by country'] })],
            }),
            CardContent(h, {
              ...context,
              children: [
                h.div
                  .attr('aria-hidden', 'true')
                  .class('h-2 rounded-full')
                  .style({
                    backgroundImage: `linear-gradient(to right, ${colors.ramp.join(', ')})`,
                  }),
                h.div
                  .class('mt-1.5 flex justify-between text-[10px] text-muted-foreground')
                  .children(h.span.children('Low'), h.span.children('High')),
                h.p
                  .class('mt-2 text-[10px] text-muted-foreground')
                  .children('Sample visitors · Natural Earth v5.1.2'),
              ],
            }),
          ],
        }),
        h.p.class('sr-only').children(
          Object.entries(visitorsByCountry)
            .map(([name, visitors]) => `${name}: ${visitors} visitors`)
            .join('; '),
        ),
      )
  },
})

export const Choropleth = provideMap(ChoroplethOwner)
