/* @license Derived from mapcn fd8ce8f. MIT. See ../LICENSE. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Badge } from '@effect-ui-visuals/fluid/badge'
import { LinkButton } from '@effect-ui-visuals/fluid/button'
import { Card, CardContent, CardHeader, CardTitle } from '@effect-ui-visuals/fluid/card'
import { Map, MapPresentation, provideMap } from '../src/map.js'
import { MapButton } from '../src/map-button.js'
import { MapRoute, RouteMarker, RouteProgress } from '../src/layers/index.js'
import { MapMarker, MapControls } from '../src/overlays/index.js'
import {
  deliveryMeals,
  deliveryRoute,
  pickup,
  dropoff,
  progressFraction,
  remainingDistance,
  remainingDuration,
} from './ops/delivery-data.js'
import { icon } from './ops/presentation.js'

const Message = UiSchema.TaggedEnum({ Timeline: {}, Contact: {} })
const Owner = Html.component({
  name: 'MapcnDeliveryTracker',
  props: MapPresentation,
  model: Schema.Struct({ panel: Schema.Literals(['none', 'timeline', 'contact']) }),
  message: Message,
  restore: false,
}).make({
  init: () => ({ panel: 'none' }),
  update: {
    Timeline: ($) => $.evolve({ panel: $.model.panel === 'timeline' ? 'none' : 'timeline' }),
    Contact: ($) => $.evolve({ panel: $.model.panel === 'contact' ? 'none' : 'contact' }),
  },
  view: (h, model) =>
    h.section
      .attr('aria-label', 'Delivery tracker')
      .class(
        'grid min-h-[620px] overflow-hidden rounded-xl border border-border/60 bg-background lg:grid-cols-[minmax(300px,0.95fr)_1.05fr]',
      )
      .children(
        h.div.class('flex min-w-0 flex-col gap-5 p-5 md:p-6').children(
          h.header
            .class('flex items-start justify-between gap-3')
            .children(
              h.div
                .class('space-y-1')
                .children(
                  h.h2.class('text-xl font-medium tracking-tight').children('Track delivery'),
                  h.p.class('text-sm text-muted-foreground').children('Mon, Feb 10 · 2–3 PM'),
                ),
              Badge(h, { color: 'blue', variant: 'dot', children: ['On the way'] }),
            ),
          Card(h, {
            className: 'border border-border/60',
            children: (context) => [
              CardHeader(h, {
                ...context,
                children: [
                  CardTitle(h, { ...context, children: [`Order items (${deliveryMeals.length})`] }),
                ],
              }),
              CardContent(h, {
                ...context,
                className: 'space-y-4',
                children: [
                  ...deliveryMeals.map((meal) =>
                    h.div
                      .key(meal.name)
                      .class('flex items-center gap-3')
                      .children(
                        h.span
                          .class(
                            'grid size-8 shrink-0 place-items-center rounded-full bg-muted text-muted-foreground',
                          )
                          .children(icon(h, 'store')),
                        h.div
                          .class('min-w-0 flex-1 space-y-1')
                          .children(
                            h.p.class('text-sm font-medium').children(meal.name),
                            h.p.class('text-xs text-muted-foreground').children(meal.price),
                          ),
                        Badge(h, { size: 'compact', children: [`×${meal.quantity}`] }),
                      ),
                  ),
                  h.div
                    .class(
                      'flex items-center justify-between border-t border-border/60 pt-3 text-sm',
                    )
                    .children(
                      h.span.class('text-muted-foreground').children('Bundle total'),
                      h.span.class('font-medium tabular-nums').children('$189.00'),
                    ),
                ],
              }),
            ],
          }),
          h.dl
            .class('grid grid-cols-2 gap-3')
            .children(
              h.div
                .class('space-y-1 rounded-lg bg-muted/40 p-3')
                .children(
                  h.dt.class('text-xs text-muted-foreground').children('Pickup confirmed'),
                  h.dd.class('text-sm').children('Feb 10 at 1:48 PM'),
                ),
              h.div
                .class('space-y-1 rounded-lg bg-muted/40 p-3')
                .children(
                  h.dt.class('text-xs text-muted-foreground').children('Remaining travel'),
                  h.dd
                    .class('text-sm tabular-nums')
                    .children(`${remainingDuration} · ${remainingDistance}`),
                ),
            ),
          h.div.class('flex flex-wrap gap-2').children(
            MapButton(h, {
              key: 'timeline',
              expanded: model.panel === 'timeline',
              variant: 'secondary',
              buttonSize: 'compact',
              leadingIcon: icon(h, 'clock'),
              active: model.panel === 'timeline',
              onPress: Message.Timeline(),
              children: ['View timeline'],
            }),
            MapButton(h, {
              key: 'contact',
              expanded: model.panel === 'contact',
              variant: 'tertiary',
              buttonSize: 'compact',
              leadingIcon: icon(h, 'person'),
              active: model.panel === 'contact',
              onPress: Message.Contact(),
              children: ['Contact courier'],
            }),
          ),
          model.panel === 'timeline' &&
            h.div
              .attr('aria-label', 'Delivery timeline')
              .class('rounded-lg border border-border/60 p-3')
              .children(
                h.ol
                  .class('space-y-3 text-sm')
                  .children(
                    h.li.children('1:35 PM · Order prepared'),
                    h.li.children('1:48 PM · Courier collected your order'),
                    h.li
                      .class('font-medium')
                      .children(
                        `On the way · ${Math.round(progressFraction * 100)}% of the route covered`,
                      ),
                    h.li
                      .class('text-muted-foreground')
                      .children(`Arriving in approximately ${remainingDuration}`),
                  ),
              ),
          model.panel === 'contact' &&
            h.div
              .attr('aria-label', 'Courier contact')
              .class('flex items-center gap-3 rounded-lg border border-border/60 p-3')
              .children(
                h.span
                  .class('grid size-9 place-items-center rounded-full bg-muted')
                  .children(icon(h, 'person')),
                h.div
                  .class('flex-1 text-sm')
                  .children(
                    h.p.class('font-medium').children('Alex · Your courier'),
                    h.p
                      .class('text-xs text-muted-foreground')
                      .children('Demo contact · No live tracking'),
                  ),
                LinkButton(h, {
                  href: 'tel:+12125550142',
                  variant: 'secondary',
                  buttonSize: 'compact',
                  ariaLabel: 'Call demo courier at 212 555 0142',
                  children: ['Call'],
                }),
              ),
          h.p
            .class('mt-auto text-xs text-muted-foreground')
            .children('Fixed Brooklyn road fixture · 45% progress · Not a live delivery'),
        ),
        h.div.class('relative min-h-[360px] max-lg:row-start-1 lg:min-h-[620px]').children(
          Map(h, {
            key: 'delivery-map',
            ariaLabel: 'Delivery route in Brooklyn',
            ...h.props,
            className: 'absolute inset-0',
            center: [-73.9518, 40.6866],
            zoom: 14.7,
            minZoom: 12,
            maxZoom: 17,
            children: [
              MapControls(h, { key: 'controls', showCompass: true }),
              MapRoute(h, {
                key: 'delivery-route',
                coordinates: deliveryRoute.coordinates,
                progress: progressFraction,
                color: h.props.theme === 'dark' ? '#e5e7eb' : '#6b7280',
                width: 5.2,
                opacity: 0.5,
                interactive: false,
                children: (route) => [
                  RouteProgress(h, {
                    key: 'progress',
                    route,
                    color: '#3b82f6',
                    width: 6,
                    opacity: 0.95,
                  }),
                  RouteMarker(h, {
                    key: 'courier',
                    route,
                    at: 'progress',
                    label: `Courier · ${remainingDuration} away`,
                    tooltip: `Courier · ${remainingDuration} away`,
                    children: [
                      h.span
                        .class(
                          'grid size-9 place-items-center rounded-full border-2 border-background bg-blue-500 text-white shadow-md',
                        )
                        .children(icon(h, 'truck')),
                    ],
                    popup: {
                      title: 'Courier progress',
                      children: [
                        h.p
                          .class('text-sm')
                          .children(
                            `${Math.round(progressFraction * 100)}% covered · ${remainingDistance} remaining`,
                          ),
                      ],
                    },
                  }),
                ],
              }),
              MapMarker(h, {
                key: 'pickup',
                longitude: pickup.lng,
                latitude: pickup.lat,
                label: 'Pickup · Lexington Avenue',
                tooltip: 'Pickup confirmed · 1:48 PM',
                children: [
                  h.span
                    .class(
                      'grid size-7 place-items-center rounded-full bg-emerald-500 text-white shadow-md',
                    )
                    .children(icon(h, 'store', 14)),
                ],
              }),
              MapMarker(h, {
                key: 'dropoff',
                longitude: dropoff.lng,
                latitude: dropoff.lat,
                label: 'Dropoff · Classon Avenue',
                tooltip: 'Your delivery destination',
                children: [
                  h.span
                    .class(
                      'grid size-7 place-items-center rounded-full bg-rose-500 text-white shadow-md',
                    )
                    .children(icon(h, 'home', 14)),
                ],
              }),
            ],
          }),
        ),
      ),
})

export const DeliveryTracker = provideMap(Owner)
