import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Map, MapPresentation, provideMap } from '../src/map'
import { MapControls, MapMarker, MarkerContent, MarkerLabel } from '../src/overlays'
import { MapRoute, RouteMarker, RouteProgress } from '../src/layers'
import type { LngLat } from '../src/runtime'

const townHall = [18.0542, 59.3275] satisfies LngLat
const route: ReadonlyArray<LngLat> = [
  townHall,
  [18.0589, 59.3275],
  [18.0626, 59.3284],
  [18.0655, 59.3261],
  [18.0685, 59.3257],
  [18.0703, 59.3254],
  [18.0716, 59.3268],
]

export const MapExample = provideMap(
  Html.component({
    name: 'Mapcn.Example.Map',
    props: MapPresentation,
    model: Schema.Void,
    message: Schema.Never,
  }).make({
    init: () => undefined,
    update: ($) => $.model,
    view: (h) =>
      Map(h, {
        ...h.props,
        key: 'stockholm',
        ariaLabel: 'Stockholm walking map',
        center: [18.064, 59.3272],
        zoom: 14.2,
        scrollZoom: false,
        className: 'h-[min(60vh,34rem)] min-h-80',
        children: [
          MapRoute(h, {
            key: 'old-town-walk',
            coordinates: route,
            color: '#668dce',
            width: 3,
            progress: 0.62,
            children: (measured) => [
              RouteProgress(h, { key: 'walked', route: measured, color: '#3562b8' }),
              RouteMarker(h, {
                key: 'walker',
                route: measured,
                at: 'progress',
                label: 'Walk progress',
              }),
            ],
          }),
          MapMarker(h, {
            key: 'city-hall',
            longitude: townHall[0],
            latitude: townHall[1],
            label: 'Stockholm City Hall',
            tooltip: 'Stockholm City Hall',
            children: [
              h.span
                .class('relative block')
                .children(
                  MarkerContent(h),
                  MarkerLabel(h, { children: ['City Hall'], position: 'bottom' }),
                ),
            ],
            popup: {
              title: 'Stockholm City Hall',
              children: [
                h.p
                  .class('max-w-48 text-sm text-muted-foreground')
                  .children('Start the walk on the waterfront at Kungsholmen.'),
              ],
            },
          }),
          MapMarker(h, {
            key: 'old-town',
            longitude: 18.0716,
            latitude: 59.3268,
            label: 'Gamla Stan',
            tooltip: 'Gamla Stan',
            popup: {
              title: 'Gamla Stan',
              children: [
                h.p
                  .class('max-w-48 text-sm text-muted-foreground')
                  .children('Finish at Stockholm’s historic Old Town.'),
              ],
            },
          }),
          MapControls(h, {
            key: 'controls',
            showZoom: true,
            showCompass: true,
            showFullscreen: true,
          }),
        ],
      }),
  }),
)
