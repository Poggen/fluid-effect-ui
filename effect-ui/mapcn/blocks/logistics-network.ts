/* @license Derived from mapcn fd8ce8f. MIT. See ../LICENSE. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Badge } from '@effect-ui-visuals/fluid/badge'
import { FilterToolbar, Filters, type FilterField } from '@effect-ui-visuals/fluid/filter-toolbar'
import { ScrollArea } from '@effect-ui-visuals/fluid/scroll-area'
import { Map, MapPresentation, provideMap } from '../src/map.js'
import { MapArc, type MapArcDatum } from '../src/layers/index.js'
import { MapControls, MapMarker } from '../src/overlays/index.js'
import { hubs, routes, modeConfig, statusConfig, regionLabels } from './ops/logistics-data.js'
import { icon, metric } from './ops/presentation.js'

const fields: ReadonlyArray<FilterField> = [
  {
    id: 'mode',
    label: 'Transport',
    defaultValue: { kind: 'options', values: ['air', 'ground'], op: 'is' },
    fixedOperator: true,
    options: [
      { value: 'air', label: 'Air freight' },
      { value: 'ground', label: 'Ground' },
    ],
  },
  {
    id: 'status',
    label: 'Status',
    defaultValue: { kind: 'options', values: ['active', 'delayed'], op: 'is' },
    fixedOperator: true,
    options: [
      { value: 'active', label: 'Active' },
      { value: 'delayed', label: 'Delayed' },
    ],
  },
  {
    id: 'region',
    label: 'Region',
    defaultValue: { kind: 'options', values: ['west', 'midwest', 'south', 'northeast'], op: 'is' },
    fixedOperator: true,
    searchable: true,
    options: Object.entries(regionLabels).map(([value, label]) => ({ value, label })),
  },
]
const initialFilters = fields.map(({ id, defaultValue }) => ({ id, value: defaultValue }))
const Message = UiSchema.TaggedEnum({ Changed: { filters: Filters } })

function includes(filters: Filters, id: string, value: string) {
  const filter = filters.find((entry) => entry.id === id)?.value
  if (!filter || filter.kind !== 'options') return true
  const found = filter.values.includes(value)
  return filter.op === 'is' ? found : !found
}

const Owner = Html.component({
  name: 'MapcnLogisticsNetwork',
  props: MapPresentation,
  model: Schema.Struct({ filters: Filters }),
  message: Message,
  restore: false,
}).make({
  init: () => ({ filters: initialFilters }),
  update: { Changed: ($, { filters }) => $.evolve({ filters }) },
  view: (h, model) => {
    const visibleHubs = hubs.filter((hub) => includes(model.filters, 'region', hub.region))
    const visibleIds = new Set(visibleHubs.map((hub) => hub.id))
    const visibleRoutes = routes.filter(
      (route) =>
        includes(model.filters, 'mode', route.mode) &&
        includes(model.filters, 'status', route.status) &&
        visibleIds.has(route.from) &&
        visibleIds.has(route.to),
    )
    const total = visibleRoutes.reduce((sum, route) => sum + route.shipments, 0)
    const onTime = visibleRoutes
      .filter((route) => route.status === 'active')
      .reduce((sum, route) => sum + route.shipments, 0)
    const onTimeRate = total === 0 ? 0 : Math.round((onTime / total) * 100)
    const arcs = visibleRoutes.flatMap((route): Array<MapArcDatum & { readonly color: string }> => {
      const from = hubs.find((hub) => hub.id === route.from)
      const to = hubs.find((hub) => hub.id === route.to)
      return from && to
        ? [
            {
              id: `${route.from}-${route.to}`,
              from: [from.lng, from.lat],
              to: [to.lng, to.lat],
              color:
                route.status === 'delayed'
                  ? statusConfig.delayed.color
                  : modeConfig[route.mode].color,
            },
          ]
        : []
    })
    return h.section
      .attr('aria-label', 'Logistics network')
      .class(
        'grid min-h-[620px] overflow-hidden rounded-xl border border-border/60 bg-background lg:grid-cols-[280px_minmax(0,1fr)]',
      )
      .children(
        h.aside
          .class('flex min-h-0 min-w-0 flex-col border-border/60 max-lg:border-b lg:border-r')
          .children(
            h.header.class('space-y-4 border-b border-border/60 p-4').children(
              h.div
                .class('flex items-center gap-2.5')
                .children(
                  h.span
                    .class('grid size-8 place-items-center rounded-lg bg-muted')
                    .children(icon(h, 'network')),
                  h.div.children(
                    h.h2.class('text-sm font-medium').children('Logistics network'),
                    h.p
                      .class('text-xs text-muted-foreground')
                      .children('Domestic routes · United States'),
                  ),
                ),
              h.dl
                .class('grid grid-cols-2 gap-3')
                .attr('aria-live', 'polite')
                .children(
                  metric(h, 'Shipments', total.toLocaleString('en-US')),
                  metric(h, 'On time', `${onTimeRate}%`),
                ),
              h.div
                .attr('aria-hidden', 'true')
                .class('flex h-1 gap-0.5 overflow-hidden rounded-full bg-muted')
                .children(
                  h.span.class('bg-emerald-500').style({ width: `${onTimeRate}%` }),
                  h.span
                    .class('bg-amber-500')
                    .style({ width: `${total === 0 ? 0 : 100 - onTimeRate}%` }),
                ),
            ),
            ScrollArea(h, {
              key: 'network-filters',
              ariaLabel: 'Logistics filters and hubs',
              className: 'max-lg:max-h-[320px] lg:h-[492px]',
              children: [
                h.div.class('space-y-5 p-4').children(
                  h.div.class('space-y-2').children(
                    h.h3
                      .class('text-xs font-medium text-muted-foreground')
                      .children('Filter routes'),
                    FilterToolbar(h, {
                      key: 'filters',
                      props: {
                        id: h.id('filters'),
                        fields,
                        filters: model.filters,
                        size: 'compact',
                        className: 'flex-wrap',
                        chipsClassName: 'flex-wrap',
                      },
                      onEmit: { FiltersRequested: ({ filters }) => Message.Changed({ filters }) },
                    }),
                  ),
                  h.div.class('space-y-2').children(
                    h.h3
                      .class('text-xs font-medium text-muted-foreground')
                      .children(`Visible hubs (${visibleHubs.length})`),
                    h.ul.class('space-y-2').children(
                      visibleHubs.map((hub) =>
                        h.li
                          .key(hub.id)
                          .class('flex items-center justify-between gap-2 text-xs')
                          .children(
                            h.span.children(hub.city),
                            h.span
                              .class('tabular-nums text-muted-foreground')
                              .children(hub.shipments.toLocaleString('en-US')),
                          ),
                      ),
                    ),
                    visibleHubs.length === 0 &&
                      h.p
                        .class('py-4 text-xs text-muted-foreground')
                        .children('No hubs match these filters.'),
                  ),
                ),
              ],
            }),
          ),
        h.div.class('relative min-h-[420px] min-w-0 lg:min-h-[620px]').children(
          Map(h, {
            key: 'network-map',
            ariaLabel: 'Domestic logistics routes',
            ...h.props,
            center: [-98, 38],
            zoom: 3.2,
            projection: { type: 'globe' },
            className: 'absolute inset-0',
            children: [
              MapControls(h, { key: 'controls', showCompass: true }),
              MapArc(h, {
                key: 'network-routes',
                data: arcs,
                curvature: 0.3,
                paint: { 'line-color': ['get', 'color'], 'line-width': 2, 'line-opacity': 0.65 },
                interactive: false,
              }),
              ...visibleHubs.map((hub) =>
                MapMarker(h, {
                  key: hub.id,
                  longitude: hub.lng,
                  latitude: hub.lat,
                  label: `${hub.city} logistics hub`,
                  tooltip: `${hub.city} · ${hub.shipments.toLocaleString('en-US')} shipments · ${regionLabels[hub.region]}`,
                  children: [
                    h.span.class(
                      `${hub.type === 'primary' ? 'size-3.5' : 'size-2.5'} block rounded-full border-2 border-white bg-blue-500 shadow-md`,
                    ),
                  ],
                  popup: {
                    title: hub.city,
                    closeButton: true,
                    children: [
                      h.p.class('pr-4 text-sm font-medium').children(hub.city),
                      h.p
                        .class('mt-1 text-xs text-muted-foreground')
                        .children(
                          `${hub.shipments.toLocaleString('en-US')} shipments · ${regionLabels[hub.region]} · ${hub.type} hub`,
                        ),
                    ],
                  },
                }),
              ),
            ],
          }),
          h.div
            .class(
              'pointer-events-none absolute left-3 right-14 top-3 z-10 flex flex-wrap items-center gap-2 rounded-lg border border-border/40 bg-background/85 px-3 py-2 backdrop-blur-md',
            )
            .children(
              Badge(h, { variant: 'dot', color: 'blue', size: 'compact', children: ['Air'] }),
              Badge(h, { variant: 'dot', color: 'green', size: 'compact', children: ['Ground'] }),
              Badge(h, { variant: 'dot', color: 'orange', size: 'compact', children: ['Delayed'] }),
              h.span
                .class('ml-auto text-xs tabular-nums text-muted-foreground')
                .attr('aria-live', 'polite')
                .children(`${visibleRoutes.length} of ${routes.length} routes`),
            ),
        ),
      )
  },
})

export const LogisticsNetwork = provideMap(Owner)
