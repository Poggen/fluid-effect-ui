/* @license Derived from mapcn. MIT. See ../LICENSE. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Map, MapPresentation, provideMap } from '../src/map.js'
import { MapGeoJSON } from '../src/layers/index.js'
import { MapControls, MapMarker } from '../src/overlays/index.js'
import {
  locations,
  visitedPagesRows,
  countriesRows,
  referrersRows,
  browsersRows,
} from './world/analytics-data.js'
import { Attribution, BreakdownCard, OverviewCard, WORLD_GEOJSON } from './world/presentation.js'

const AnalyticsMapOwner = Html.component({
  name: 'MapcnAnalyticsMap',
  props: MapPresentation,
  model: Schema.Struct({}),
  message: UiSchema.TaggedEnum({ Noop: {} }),
}).make({
  init: () => ({}),
  update: { Noop: ($) => $.model },
  view: (h) =>
    h.section
      .attr('aria-label', 'Global website analytics')
      .class('min-h-[40rem] bg-background')
      .children(
        h.div.class('relative h-[38rem] bg-card').children(
          Map(h, {
            key: 'world',
            ariaLabel: 'Active users by city',
            center: [-2, 16],
            zoom: 1.4,
            minZoom: 1.4,
            maxZoom: 4,
            blank: true,
            scrollZoom: false,
            dragRotate: false,
            ...h.props,
            children: [
              MapGeoJSON(h, {
                key: 'countries',
                data: WORLD_GEOJSON,
                lineOpacity: 0,
              }),
              ...locations.map((location) =>
                MapMarker(h, {
                  key: location.city,
                  longitude: location.lng,
                  latitude: location.lat,
                  label: `${location.city}: ${location.size} active users`,
                  tooltip: `${location.city} · ${location.size} active users`,
                  children: [
                    h.span
                      .attr('aria-hidden', 'true')
                      .class(
                        'block rounded-full bg-[var(--chart-2,#8b5cf6)]/70 transition-transform hover:scale-110 motion-reduce:transition-none',
                      )
                      .style({ width: `${location.size * 3}px`, height: `${location.size * 3}px` }),
                  ],
                }),
              ),
              MapControls(h, { key: 'controls' }),
            ],
          }),
          h.div
            .attr('aria-hidden', 'true')
            .class(
              'pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-background',
            ),
          OverviewCard(h),
        ),
        h.div
          .class('grid gap-4 p-4 md:grid-cols-2 xl:grid-cols-4')
          .children(
            BreakdownCard(h, 'Visited pages', 'Page', visitedPagesRows),
            BreakdownCard(h, 'Referrers', 'Source', referrersRows),
            BreakdownCard(h, 'Countries', 'Country', countriesRows),
            BreakdownCard(h, 'Browsers', 'Browser', browsersRows),
          ),
        Attribution(h),
      ),
})

export const AnalyticsMap = provideMap(AnalyticsMapOwner)
