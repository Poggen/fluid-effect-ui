import { Component, type View } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { twMerge } from 'tailwind-merge'
import { MapEvent, MountMap } from './map-host'
import { MapConfiguration } from './map-options'
import { mapSessionLayer } from './runtime'

export { MapEvent }
export { MapPresentation } from './map-options'
export type { MapConfiguration, MapStyleOption, MapViewport } from './map-options'

const StageProps = Schema.Struct({ ...MapConfiguration.fields, observeViewport: Schema.Boolean })
const State = Schema.TaggedUnion({
  Loading: {},
  Ready: {},
  Failed: { detail: Schema.String },
})

const MapStage = Html.component({
  name: 'Mapcn.Map',
  props: StageProps,
  model: State,
  message: MapEvent,
  events: MapEvent,
  restore: false,
}).make({
  init: () => State.cases.Loading.make({}),
  update: ($, event) => {
    switch (event._tag) {
      case 'Ready':
        return $.set(State.cases.Ready.make({})).emit(event)
      case 'Failed':
        return $.set(State.cases.Failed.make({ detail: event.detail })).emit(event)
      case 'ViewportChanged':
        return $.emit(event)
    }
  },
  parts: (p, state) => ({
    state,
    renderer: p.part('div', (node) => node.onMount(MountMap(p.props))),
  }),
})

type Events = typeof MapEvent.Type
export interface MapProps<Msg, R = never> extends MapConfiguration {
  readonly key: string
  readonly className?: string
  readonly children?: View.Children<Msg, R>
  readonly loading?: boolean
  readonly fallback?: View.Input<Msg, R>
  readonly onEmit?: {
    readonly [K in Events['_tag']]?: (
      event: Extract<Events, { readonly _tag: K }>,
    ) => Msg | undefined
  }
}

export const provideMap = <C extends Component.Any>(owner: C) =>
  Component.provide(owner, mapSessionLayer, { local: true })

export function Map<Msg, R = never>(h: Html.H<Msg>, options: MapProps<Msg, R>) {
  const { key, className, children, fallback, loading, onEmit, ...configuration } = options
  return MapStage<Msg, R>(h, {
    key,
    props: { ...configuration, observeViewport: onEmit?.ViewportChanged !== undefined },
    onEmit: {
      Failed: (event) => onEmit?.Failed?.(event),
      Ready: (event) => onEmit?.Ready?.(event),
      ViewportChanged: (event) => onEmit?.ViewportChanged?.(event),
    },
    view: (parts) => {
      const showingFallback = parts.state._tag !== 'Ready' || loading === true
      return h.section
        .attrs({
          'data-mapcn-root': '',
          'data-mapcn-state': parts.state._tag.toLowerCase(),
          'aria-label': configuration.ariaLabel ?? 'Map',
          'aria-busy': parts.state._tag === 'Loading' || loading === true ? 'true' : undefined,
        })
        .class(twMerge('relative isolate w-full overflow-hidden bg-muted', className ?? 'h-full'))
        .children(
          h.div
            .key('renderer')
            .class('absolute inset-0')
            .children(
              parts.renderer(
                h.div.attr('data-mapcn-renderer', '').class('maplibregl-map size-full'),
              ),
            ),
          h.div
            .key('overlay')
            .attrs({ 'data-mapcn-overlay': '', inert: showingFallback ? '' : undefined })
            .class('pointer-events-none absolute inset-0')
            .children(children ?? []),
          showingFallback &&
            h.div
              .key('fallback')
              .class(
                'absolute inset-0 grid place-items-center px-6 text-center text-sm text-muted-foreground',
              )
              .attr('role', 'status')
              .children(
                parts.state._tag === 'Failed' ? 'Map unavailable' : (fallback ?? 'Loading map'),
              ),
        )
    },
  })
}
