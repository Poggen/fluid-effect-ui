/* @license Derived from mapcn. MIT. See ../LICENSE. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardAction,
} from '@effect-ui-visuals/fluid/card'
import { Badge } from '@effect-ui-visuals/fluid/badge'
import { Map, MapPresentation, provideMap } from '../src/map.js'
import { MapGeoJSON } from '../src/layers/index.js'
import { MapMarker } from '../src/overlays/index.js'
import { totalVisitors, visitorGrowth, visitorLocations } from './world/visitor-data.js'
import { WORLD_GEOJSON } from './world/presentation.js'

const AnalyticsCardOwner = Html.component({
  name: 'MapcnAnalyticsCard',
  props: MapPresentation,
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({ Noop: {} }),
}).make({
  init: () => ({}),
  update: { Noop: ($) => $.model },
  view: (h) =>
    h.section
      .attr('aria-label', 'Visitor analytics card')
      .class('flex min-h-[36rem] items-center justify-center bg-background p-4 md:p-8')
      .children(
        Card(h, {
          className:
            'relative aspect-[16/10] w-full max-w-md overflow-hidden border border-border/50 bg-card !pb-0',
          children: (context) => [
            h.div.class('absolute inset-0').children(
              Map(h, {
                key: 'visitors',
                ariaLabel: 'Visitor distribution around the world',
                center: [1, 30],
                zoom: 0.8,
                blank: true,
                interactive: false,
                ...h.props,
                children: [
                  MapGeoJSON(h, {
                    key: 'countries',
                    data: WORLD_GEOJSON,
                    lineOpacity: 0,
                  }),
                  ...visitorLocations.map((location) => {
                    const size = Math.round(10 + Math.sqrt(location.visitors) * 2.2)
                    return MapMarker(h, {
                      key: location.city,
                      longitude: location.lng,
                      latitude: location.lat,
                      label: `${location.city}: ${location.visitors} visitors`,
                      tooltip: `${location.city} · ${location.visitors} visitors`,
                      children: [
                        h.span
                          .attr('aria-hidden', 'true')
                          .class('block rounded-full bg-[var(--chart-2,#8b5cf6)]/70')
                          .style({ width: `${size}px`, height: `${size}px` }),
                      ],
                    })
                  }),
                ],
              }),
            ),
            CardHeader(h, {
              ...context,
              className:
                'relative z-10 bg-gradient-to-b from-card via-card/90 to-transparent pb-10',
              children: [
                CardDescription(h, { ...context, children: ['Visitors'] }),
                CardTitle(h, {
                  ...context,
                  className: 'text-xl tabular-nums',
                  children: [totalVisitors],
                }),
                CardAction(h, {
                  ...context,
                  children: [
                    Badge(h, {
                      variant: 'ghost',
                      color: 'green',
                      size: 'compact',
                      children: [`${visitorGrowth} growth`],
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ),
})

export const AnalyticsCard = provideMap(AnalyticsCardOwner)
