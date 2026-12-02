/* @license Derived from mapcn. MIT. See ../LICENSE. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Tabs } from '@effect-ui-visuals/fluid/tabs'
import { ScrollArea } from '@effect-ui-visuals/fluid/scroll-area'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Badge } from '@effect-ui-visuals/fluid/badge'
import { Map, MapPresentation, provideMap } from '../src/map.js'
import { MapGeoJSON } from '../src/layers/index.js'
import { MapControls, MapMarker, MapPopup } from '../src/overlays/index.js'
import { mapView, members } from './world/community-data.js'
import { groupMembers, MemberAvatar, RevealSelectedMember } from './world/community.js'
import { WORLD_GEOJSON } from './world/presentation.js'

const Camera = Schema.Struct({
  center: Schema.Tuple([Schema.Finite, Schema.Finite]),
  zoom: Schema.Finite,
  bearing: Schema.Finite,
  pitch: Schema.Finite,
})
const Message = UiSchema.TaggedEnum({
  Filtered: { filter: Schema.Literals(['all', 'awake']) },
  Selected: { id: Schema.String },
  Moved: Camera.fields,
  Zoomed: { longitude: Schema.Finite, latitude: Schema.Finite, zoom: Schema.Finite },
  Closed: {},
})
const awakeMembers = members.filter((member) => member.awake)

const CommunityGlobeOwner = Html.component({
  name: 'MapcnCommunityGlobe',
  props: MapPresentation,
  model: Schema.Struct({
    filter: Schema.Literals(['all', 'awake']),
    selectedId: Schema.NullOr(Schema.String),
    camera: Camera,
  }),
  message: Message,
  restore: false,
}).make({
  init: () => ({
    filter: 'all',
    selectedId: null,
    camera: { center: mapView.center, zoom: mapView.zoom, bearing: 0, pitch: 0 },
  }),
  update: {
    Filtered: ($, { filter }) =>
      $.evolve({
        filter,
        selectedId:
          filter === 'awake' && !members.find((member) => member.id === $.model.selectedId)?.awake
            ? null
            : $.model.selectedId,
      }),
    Selected: ($, { id }) => {
      const member = members.find((candidate) => candidate.id === id)
      return member
        ? $.evolve({
            selectedId: id,
            camera: { ...$.model.camera, center: [member.lng, member.lat], zoom: mapView.maxZoom },
          })
        : $.model
    },
    Moved: ($, { center, zoom, bearing, pitch }) =>
      $.evolve({ camera: { center, zoom, bearing, pitch } }),
    Zoomed: ($, { longitude, latitude, zoom }) =>
      $.evolve({ camera: { ...$.model.camera, center: [longitude, latitude], zoom } }),
    Closed: ($) => $.evolve({ selectedId: null }),
  },
  view: (h, model) => {
    const visible = model.filter === 'awake' ? awakeMembers : members
    const groups = groupMembers(visible, Math.round(model.camera.zoom * 2) / 2)
    const selected = visible.find((member) => member.id === model.selectedId)
    return h.section
      .attr('aria-label', 'Global community')
      .class(
        'flex h-[44rem] min-h-[36rem] flex-col-reverse overflow-hidden rounded-xl border border-border/50 bg-background md:flex-row',
      )
      .children(
        h.aside
          .class(
            'flex h-1/2 shrink-0 flex-col bg-sidebar text-sidebar-foreground md:h-auto md:w-72 md:border-r md:border-border/60',
          )
          .children(
            h.div.class('p-3').children(
              h.div.class('flex items-center justify-between').children(
                h.h2.class('text-sm font-medium').children('Community'),
                Badge(h, {
                  size: 'compact',
                  variant: 'dot',
                  color: 'green',
                  children: [`${awakeMembers.length} awake`],
                }),
              ),
              h.p
                .class('mt-1 text-xs tabular-nums text-muted-foreground')
                .children(`${members.length} members around the world`),
              Tabs(h, {
                key: 'community-filter',
                value: model.filter,
                ariaLabel: 'Community members',
                size: 'compact',
                className: 'mt-3',
                items: [
                  { value: 'all', label: 'All' },
                  { value: 'awake', label: 'Awake' },
                ],
                onSelected: (filter) =>
                  Message.Filtered({ filter: filter === 'awake' ? 'awake' : 'all' }),
              }),
            ),
            ScrollArea(h, {
              key: 'members',
              ariaLabel: 'Community member list',
              className: 'min-h-0 flex-1',
              contentClassName: 'p-2',
              children: [
                h.ul.class('flex flex-col gap-1').children(
                  visible.map((member) =>
                    h.li.key(member.id).children(
                      Button(h, {
                        variant: 'ghost',
                        active: member.id === selected?.id,
                        className: '!h-auto w-full !justify-start !px-2 !py-2 text-left',
                        onPress: Message.Selected({ id: member.id }),
                        children: [
                          MemberAvatar(h, member),
                          h.span
                            .class('min-w-0 flex-1')
                            .children(
                              h.span
                                .class('block truncate text-xs font-medium')
                                .children(member.name),
                              h.span
                                .class('block truncate text-[11px] text-muted-foreground')
                                .children(member.city),
                            ),
                          h.span
                            .class('shrink-0 text-[11px] tabular-nums text-muted-foreground')
                            .children(`${member.awake ? '' : '☾ '}${member.localTime}`),
                        ],
                      })
                        .attrs({ 'aria-pressed': member.id === selected?.id ? 'true' : 'false' })
                        .onMount(RevealSelectedMember({ selected: member.id === selected?.id })),
                    ),
                  ),
                ),
              ],
            }),
          ),
        h.div.class('relative min-h-0 min-w-0 flex-1').children(
          Map(h, {
            key: 'community',
            cameraTransition: 'fly',
            ariaLabel: 'Community members on a globe',
            blank: true,
            projection: { type: 'globe' },
            ...h.props,
            center: mapView.center,
            zoom: mapView.zoom,
            minZoom: mapView.minZoom,
            maxZoom: mapView.maxZoom,
            viewport: model.camera,
            onEmit: { ViewportChanged: ({ viewport }) => Message.Moved(viewport) },
            children: [
              MapGeoJSON(h, {
                key: 'countries',
                data: WORLD_GEOJSON,
                linePaint: false,
              }),
              ...groups.flatMap((group) => {
                const lead = group.members[0]
                if (!lead) return []
                const count = group.members.length
                return [
                  MapMarker(h, {
                    key: lead.id,
                    longitude: group.lng,
                    latitude: group.lat,
                    label:
                      count > 1
                        ? `${count} community members near ${lead.city}`
                        : `${lead.name}, ${lead.city}, ${lead.localTime} local, ${lead.awake ? 'awake' : 'asleep'}`,
                    tooltip: group.members
                      .map((member) => `${member.name} · ${member.city} · ${member.localTime}`)
                      .join('; '),
                    onPress:
                      count > 1 && model.camera.zoom < mapView.maxZoom
                        ? Message.Zoomed({
                            longitude: group.lng,
                            latitude: group.lat,
                            zoom: Math.min(model.camera.zoom + 2, mapView.maxZoom),
                          })
                        : Message.Selected({ id: lead.id }),
                    children: [
                      h.span
                        .class(
                          'relative block transition-transform hover:scale-110 motion-reduce:transition-none',
                        )
                        .children(
                          MemberAvatar(h, lead, true),
                          count > 1
                            ? h.span
                                .class(
                                  'absolute -right-1 -top-1 flex size-4.5 items-center justify-center rounded-full bg-foreground text-[10px] font-medium text-background ring-2 ring-background',
                                )
                                .children(String(count))
                            : !lead.awake &&
                                h.span
                                  .attr('aria-hidden', 'true')
                                  .class(
                                    'absolute -right-1 -top-1 rounded-full bg-background px-1 text-xs',
                                  )
                                  .children('☾'),
                        ),
                    ],
                  }),
                ]
              }),
              ...(selected
                ? [
                    MapPopup(h, {
                      key: `selected-${selected.id}`,
                      longitude: selected.lng,
                      latitude: selected.lat,
                      title: selected.name,
                      label: `${selected.name} details`,
                      closeButton: true,
                      onClose: Message.Closed(),
                      className: 'pr-8',
                      children: [
                        h.div
                          .class('flex items-center gap-2.5')
                          .children(
                            MemberAvatar(h, selected),
                            h.div.children(
                              h.p.class('text-xs font-medium').children(selected.name),
                              h.p
                                .class('text-[11px] text-muted-foreground')
                                .children(selected.city),
                            ),
                          ),
                        h.p
                          .class('mt-2 text-[11px] tabular-nums text-muted-foreground')
                          .children(
                            `${selected.localTime} local, ${selected.awake ? 'awake' : 'asleep'}`,
                          ),
                      ],
                    }),
                  ]
                : []),
              MapControls(h, { key: 'controls' }),
            ],
          }),
        ),
      )
  },
})

export const CommunityGlobe = provideMap(CommunityGlobeOwner)
