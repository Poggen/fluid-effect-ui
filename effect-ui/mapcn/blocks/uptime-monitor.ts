/* @license Derived from mapcn fd8ce8f. MIT. See ../LICENSE. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Badge, type BadgeColor } from '@effect-ui-visuals/fluid/badge'
import { Card, CardContent } from '@effect-ui-visuals/fluid/card'
import { ScrollArea } from '@effect-ui-visuals/fluid/scroll-area'
import { Map, MapPresentation, provideMap } from '../src/map.js'
import { MapGeoJSON } from '../src/layers/index.js'
import { MapControls, MapMarker, MapPopup } from '../src/overlays/index.js'
import {
  edgeNodes,
  getNetworkSummary,
  mapView,
  statusMeta,
  WORLD_GEOJSON,
  type EdgeStatus,
} from './ops/uptime-data.js'
import { metric } from './ops/presentation.js'

const colors = { operational: 'emerald', degraded: 'amber', down: 'red' } satisfies Record<
  EdgeStatus,
  BadgeColor
>
const statusLabels = {
  operational: 'Operational',
  degraded: 'Degraded',
  down: 'Down',
} satisfies Record<EdgeStatus, string>
const Message = UiSchema.TaggedEnum({ Selected: { id: Schema.String }, Cleared: {} })
const Owner = Html.component({
  name: 'MapcnUptimeMonitor',
  props: MapPresentation,
  model: Schema.Struct({ selectedId: Schema.NullOr(Schema.String) }),
  message: Message,
  restore: false,
}).make({
  init: () => ({ selectedId: null }),
  update: {
    Selected: ($, { id }) => $.evolve({ selectedId: id }),
    Cleared: ($) => $.evolve({ selectedId: null }),
  },
  view: (h, model) => {
    const summary = getNetworkSummary(edgeNodes)
    const selected = edgeNodes.find((node) => node.id === model.selectedId)
    return h.section
      .attr('aria-label', 'Edge network uptime monitor')
      .class(
        'grid min-h-[550px] overflow-hidden rounded-xl border border-border/60 bg-background md:grid-cols-[250px_minmax(0,1fr)]',
      )
      .children(
        h.aside
          .class('flex min-h-0 min-w-0 flex-col border-border/60 max-md:border-b md:border-r')
          .children(
            h.header.class('space-y-3 border-b border-border/60 p-4').children(
              h.h2.class('text-sm font-medium').children('Edge network'),
              Badge(h, {
                variant: 'dot',
                color: colors[summary.status],
                size: 'compact',
                children: [summary.label],
              }),
              h.dl
                .class('grid grid-cols-2 gap-3')
                .children(
                  metric(h, 'Uptime', `${summary.avgUptime.toFixed(2)}%`),
                  metric(h, 'Edges up', `${summary.operational}/${summary.total}`),
                ),
              h.p.class('text-xs text-muted-foreground').children('Fixed network health snapshot'),
            ),
            ScrollArea(h, {
              key: 'edges',
              ariaLabel: 'Edge node status',
              className: 'h-[260px] md:h-[370px]',
              children: [
                h.ul.class('space-y-0.5 p-2').children(
                  edgeNodes.map((node) =>
                    h.li.key(node.id).children(
                      Card(h, {
                        size: 'compact',
                        selected: model.selectedId === node.id,
                        onPress: Message.Selected({ id: node.id }),
                        label: `Inspect ${node.city} edge · ${statusLabels[node.status]}`,
                        className: 'min-h-0 pb-2.5',
                        children: (context) => [
                          CardContent(h, {
                            ...context,
                            children: [
                              h.div
                                .class('flex items-center gap-2.5')
                                .children(
                                  h.span
                                    .attr('aria-hidden', 'true')
                                    .class(
                                      `size-2 shrink-0 rounded-full ${statusMeta[node.status].dot}`,
                                    ),
                                  h.div
                                    .class('min-w-0 flex-1 space-y-0.5')
                                    .children(
                                      h.p.class('truncate text-xs font-medium').children(node.city),
                                      h.p
                                        .class('truncate text-[11px] text-muted-foreground')
                                        .children(node.region),
                                    ),
                                  h.div
                                    .class('shrink-0 text-right font-mono text-[11px] tabular-nums')
                                    .children(
                                      h.p
                                        .class('uppercase text-muted-foreground')
                                        .children(node.id),
                                      h.p.children(
                                        node.status === 'down' ? '—' : `${node.latency} ms`,
                                      ),
                                    ),
                                ),
                              h.span
                                .class('sr-only')
                                .children(
                                  `${statusLabels[node.status]}, ${node.uptime.toFixed(2)}% uptime`,
                                ),
                            ],
                          }),
                        ],
                      }),
                    ),
                  ),
                ),
              ],
            }),
          ),
        h.div.class('relative min-h-[360px] min-w-0 md:min-h-[550px]').children(
          Map(h, {
            key: 'uptime-map',
            ariaLabel: 'Worldwide edge network status',
            ...h.props,
            blank: true,
            center: mapView.center,
            zoom: mapView.zoom,
            minZoom: mapView.minZoom,
            maxZoom: mapView.maxZoom,
            scrollZoom: false,
            dragRotate: false,
            className: 'absolute inset-0',
            children: [
              MapGeoJSON(h, {
                key: 'world',
                data: WORLD_GEOJSON,
                linePaint: false,
                ...(h.props.theme === undefined ? {} : { theme: h.props.theme }),
                interactive: false,
              }),
              MapControls(h, { key: 'controls' }),
              ...edgeNodes.map((node) =>
                MapMarker(h, {
                  key: node.id,
                  longitude: node.lng,
                  latitude: node.lat,
                  label: `${node.city} edge · ${statusLabels[node.status]} · ${node.status === 'down' ? 'unreachable' : `${node.latency} ms`} · ${node.uptime.toFixed(2)}% uptime`,
                  tooltip: `${node.city} (${node.id.toUpperCase()}) · ${statusLabels[node.status]} · ${node.status === 'down' ? '—' : `${node.latency} ms`} · ${node.uptime.toFixed(2)}%`,
                  onPress: Message.Selected({ id: node.id }),
                  children: [
                    h.span
                      .class('group grid size-5 place-items-center')
                      .children(
                        h.span.class(
                          `block rounded-full transition-[width,height] duration-120 motion-reduce:transition-none group-hover:size-3 ${model.selectedId === node.id ? 'size-3 ring-2 ring-background' : 'size-2'} ${statusMeta[node.status].dot}`,
                        ),
                      ),
                  ],
                }),
              ),
              selected &&
                MapPopup(h, {
                  key: `edge-popup-${selected.id}`,
                  longitude: selected.lng,
                  latitude: selected.lat,
                  offset: [0, -12],
                  title: `${selected.city} edge status`,
                  closeButton: true,
                  onClose: Message.Cleared(),
                  className: 'min-w-48',
                  children: [
                    h.div
                      .class('flex items-center gap-2 pr-4')
                      .children(
                        h.p.class('text-sm font-medium').children(selected.city),
                        h.span
                          .class('text-xs font-mono uppercase text-muted-foreground')
                          .children(selected.id),
                      ),
                    Badge(h, {
                      variant: 'ghost',
                      color: colors[selected.status],
                      size: 'compact',
                      className: 'mt-1',
                      children: [statusLabels[selected.status]],
                    }),
                    h.dl
                      .class('mt-3 grid grid-cols-2 gap-4 text-xs tabular-nums')
                      .children(
                        h.div
                          .class('space-y-1')
                          .children(
                            h.dt.class('text-muted-foreground').children('Latency'),
                            h.dd.children(
                              selected.status === 'down' ? 'Unreachable' : `${selected.latency} ms`,
                            ),
                          ),
                        h.div
                          .class('space-y-1')
                          .children(
                            h.dt.class('text-muted-foreground').children('Uptime'),
                            h.dd.children(`${selected.uptime.toFixed(2)}%`),
                          ),
                      ),
                  ],
                }),
            ],
          }),
        ),
      )
  },
})

export const UptimeMonitor = provideMap(Owner)
