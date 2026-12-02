/* @license Derived from mapcn fd8ce8f. MIT. See ../LICENSE. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { input } from '@ui-sdk/core/input'
import { createParts } from '@ui-sdk/effect/primitive'
import { Schema } from 'effect'
import { Badge } from '@effect-ui-visuals/fluid/badge'
import { Card, CardContent, CardHeader, CardTitle } from '@effect-ui-visuals/fluid/card'
import { Input } from '@effect-ui-visuals/fluid/input'
import { ScrollArea } from '@effect-ui-visuals/fluid/scroll-area'
import { Map, MapPresentation, provideMap } from '../src/map.js'
import { MapViewport } from '../src/map-options.js'
import { MapControls, MapMarker, MapPopup } from '../src/overlays/index.js'
import { MAP_CENTER, stores } from './ops/store-data.js'
import { RevealSelectedStore } from './ops/store-resources.js'
import { icon } from './ops/presentation.js'

const SearchInput = createParts(input, { root: 'input' })

const Message = UiSchema.TaggedEnum({
  Searched: { query: Schema.String },
  Selected: { id: Schema.String },
  Cleared: {},
  Moved: { viewport: MapViewport },
})
const Owner = Html.component({
  name: 'MapcnStoreLocator',
  props: MapPresentation,
  model: Schema.Struct({
    query: Schema.String,
    selectedId: Schema.NullOr(Schema.String),
    viewport: MapViewport,
  }),
  message: Message,
  restore: false,
}).make({
  init: () => {
    const first = stores[0]
    return {
      query: '',
      selectedId: first?.id ?? null,
      viewport: {
        center: first ? [first.lng, first.lat] : MAP_CENTER,
        zoom: first ? 14 : 12,
        bearing: 0,
        pitch: 0,
      },
    }
  },
  update: {
    Searched: ($, { query }) => $.evolve({ query }),
    Selected: ($, { id }) => {
      const store = stores.find((entry) => entry.id === id)
      return store
        ? $.evolve({
            selectedId: id,
            viewport: { ...$.model.viewport, center: [store.lng, store.lat], zoom: 14 },
          })
        : $.model
    },
    Cleared: ($) => $.evolve({ selectedId: null }),
    Moved: ($, { viewport }) => $.evolve({ viewport }),
  },
  view: (h, model) => {
    const query = model.query.trim().toLowerCase()
    const filtered = stores.filter((store) =>
      `${store.name} ${store.address} ${store.neighborhood}`.toLowerCase().includes(query),
    )
    const selected = filtered.find((store) => store.id === model.selectedId)
    return h.section
      .attr('aria-label', 'Store locator')
      .class(
        'grid min-h-[620px] overflow-hidden rounded-xl border border-border/60 bg-background lg:grid-cols-[320px_minmax(0,1fr)]',
      )
      .children(
        h.aside
          .class('flex min-h-0 min-w-0 flex-col border-border/60 max-lg:border-b lg:border-r')
          .children(
            h.header.class('space-y-3 border-b border-border/60 p-4').children(
              h.div.class('space-y-1').children(
                h.h2.class('text-lg font-medium tracking-tight').children('Find a store'),
                h.p
                  .class('text-xs text-muted-foreground')
                  .attr('aria-live', 'polite')
                  .children(
                    `${filtered.length} ${filtered.length === 1 ? 'location' : 'locations'} in San Francisco`,
                  ),
              ),
              SearchInput(h, {
                key: 'search',
                props: { value: model.query },
                onEmit: { ValueChange: ({ args: [query] }) => Message.Searched({ query }) },
                view: (field) =>
                  field.root(
                    Input(h, {
                      id: h.id('search'),
                      type: 'search',
                      value: model.query,
                      ariaLabel: 'Search stores',
                      placeholder: 'Search name or address',
                      size: 'compact',
                    }),
                  ),
              }),
            ),
            ScrollArea(h, {
              key: 'stores',
              ariaLabel: 'Store locations',
              className: 'h-[300px] lg:h-[492px]',
              children: [
                h.div
                  .class('space-y-1 p-2')
                  .onMount(RevealSelectedStore({ selectedId: model.selectedId }))
                  .children(
                    filtered.length === 0 &&
                      h.p
                        .class('p-6 text-center text-sm text-muted-foreground')
                        .attr('role', 'status')
                        .children('No stores match your search.'),
                    ...filtered.map((store) =>
                      Card(h, {
                        onPress: Message.Selected({ id: store.id }),
                        selected: store.id === model.selectedId,
                        label: `Select ${store.name} store`,
                        size: 'compact',
                        className: 'pb-3',
                        children: (context) => [
                          CardHeader(h, {
                            ...context,
                            children: [
                              h.div.class('flex items-start justify-between gap-2').children(
                                CardTitle(h, { ...context, children: [store.name] }),
                                Badge(h, {
                                  variant: 'ghost',
                                  color: store.openNow ? 'emerald' : 'gray',
                                  size: 'compact',
                                  children: [store.openNow ? 'Open' : 'Closed'],
                                }),
                              ),
                            ],
                          }),
                          CardContent(h, {
                            ...context,
                            className: 'space-y-1.5 text-xs text-muted-foreground',
                            children: [
                              h.p
                                .class('flex items-start gap-1.5')
                                .children(
                                  icon(h, 'pin', 13),
                                  `${store.address}, ${store.neighborhood}`,
                                ),
                              h.p
                                .class('flex items-center gap-1.5 tabular-nums')
                                .children(icon(h, 'clock', 13), store.hours),
                              h.p.class('tabular-nums').children(store.phone),
                            ],
                          }),
                        ],
                      })
                        .key(store.id)
                        .attr('data-store-id', store.id),
                    ),
                  ),
              ],
            }),
          ),
        h.div.class('relative min-h-[420px] min-w-0 lg:min-h-[620px]').children(
          Map(h, {
            key: 'store-map',
            ariaLabel: 'San Francisco store locations',
            ...h.props,
            center: MAP_CENTER,
            zoom: 12,
            minZoom: 10,
            maxZoom: 17,
            viewport: model.viewport,
            cameraTransition: 'fly',
            className: 'absolute inset-0',
            onEmit: { ViewportChanged: ({ viewport }) => Message.Moved({ viewport }) },
            children: [
              MapControls(h, { key: 'controls', showFullscreen: true, showCompass: true }),
              ...filtered.map((store) =>
                MapMarker(h, {
                  key: store.id,
                  longitude: store.lng,
                  latitude: store.lat,
                  label: `${store.name} store`,
                  tooltip: store.name,
                  onPress: Message.Selected({ id: store.id }),
                  children: [
                    h.span
                      .class(
                        `grid place-items-center rounded-full shadow-md transition-[width,height,background-color] duration-180 motion-reduce:transition-none ${store.id === model.selectedId ? 'size-9 bg-foreground/80 text-background' : 'size-7 bg-foreground text-background'}`,
                      )
                      .children(icon(h, 'pin', store.id === model.selectedId ? 18 : 14)),
                  ],
                }),
              ),
              selected &&
                MapPopup(h, {
                  key: `store-popup-${selected.id}`,
                  longitude: selected.lng,
                  latitude: selected.lat,
                  offset: [0, -26],
                  title: selected.name,
                  label: `${selected.name} details`,
                  closeButton: true,
                  onClose: Message.Cleared(),
                  className: 'min-w-56 max-w-72',
                  children: [
                    h.p.class('pr-4 text-sm font-medium').children(selected.name),
                    Badge(h, {
                      variant: 'ghost',
                      color: selected.openNow ? 'emerald' : 'gray',
                      size: 'compact',
                      className: 'mt-1',
                      children: [selected.openNow ? 'Open now' : 'Closed'],
                    }),
                    h.div.class('mt-2 space-y-1.5 text-xs text-muted-foreground').children(
                      h.p.children(`${selected.address}, ${selected.neighborhood}`),
                      h.p.class('tabular-nums').children(selected.hours),
                      h.a
                        .attrs({ href: `tel:${selected.phone.replace(/\D/g, '')}` })
                        .class('relative z-30 tabular-nums underline underline-offset-2')
                        .children(selected.phone),
                    ),
                  ],
                }),
            ],
          }),
        ),
      )
  },
})

export const StoreLocator = provideMap(Owner)
