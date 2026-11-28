import { Command, Component, Router, Subscription, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Effect, Schema, Stream } from 'effect'
import { CuratedGrid } from '../../ramka/examples/curated-grid'
import { EditorialExamples } from '../../ramka/examples/editorial'
import { FeedExample } from '../../ramka/examples/feed'
import { ModelExamples } from '../../ramka/examples/models'
import { PhotoExamples, photoEnvironmentLayer } from '../../ramka/examples/photos'
import { RoutingEvent, RoutingExamples } from '../../ramka/examples/routing'
import { ShareableAlbumEvent, ShareableAlbums } from '../../ramka/examples/shareable-albums'
import { SharedLightbox } from '../../ramka/examples/shared-lightbox'
import { Routes } from './routes'

const Photos = Component.provide(PhotoExamples, photoEnvironmentLayer)

const Message = UiSchema.TaggedEnum({
  LocationChanged: { sameDocument: Schema.Boolean },
  Routing: { event: RoutingEvent },
  Album: { event: ShareableAlbumEvent },
})

const ObserveLocation = Subscription.make(
  'Ramka/NavigationKind',
  Stream.unwrap(
    Effect.map(Router.Router, (router) =>
      Stream.concat(Stream.succeed(router.location()), router.changes).pipe(
        Stream.map(({ action }) => Message.LocationChanged({ sameDocument: action !== 'initial' })),
      ),
    ),
  ),
)

export const RamkaDemos = Html.component({
  name: 'RamkaDemos',
  props: Schema.Struct({ route: Routes.cases.Gallery }),
  model: Schema.Boolean,
  message: Message,
  restore: false,
}).make({
  init: () => false,
  subscriptions: () => [ObserveLocation],
  update: {
    LocationChanged: ($, { sameDocument }) => $.set(sameDocument),
    Album: ($, { event: { id } }) => {
      const { route } = $.props
      const previous = route.search.photo
      if (id === (previous ?? null)) return $.model
      return $.run(
        Router.patchSearch(
          Routes,
          route,
          { photo: id ?? undefined },
          {
            history: previous === undefined && id !== null ? 'push' : 'replace',
          },
        ).pipe(Command.asNoop),
      )
    },
    Routing: ($, { event }) => {
      const { route } = $.props
      if (event._tag === 'CloseCompleted') {
        return event.example === 'intercepted-routes' && route.search['ramka-route'] !== undefined
          ? $.run(Router.Back.make({}).pipe(Command.asNoop))
          : $.model
      }
      const key = event.example === 'intercepted-routes' ? 'ramka-route' : 'ramka-photo'
      if (key === 'ramka-route' && event.id === null) return $.model
      const previous = route.search[key]
      return $.run(
        Router.patchSearch(
          Routes,
          route,
          { [key]: event.id ?? undefined },
          {
            history: previous === undefined && event.id !== null ? 'push' : 'replace',
          },
        ).pipe(Command.asNoop),
      )
    },
  },
  view: (h, sameDocument) =>
    h.div.class('space-y-16').children(
      h.h1.class('text-3xl font-semibold tracking-tight').children('Lightbox'),
      Photos(h, { key: 'photos', props: {} }),
      CuratedGrid(h, { key: 'curated-grid' }),
      ShareableAlbums(h, {
        key: 'shareable-albums',
        props: { photoId: h.props.route.search.photo ?? null },
        onEmit: (event) => Message.Album({ event }),
      }),
      SharedLightbox(h, { key: 'shared-lightbox' }),
      FeedExample(h, { key: 'feed' }),
      RoutingExamples(h, {
        key: 'routing',
        props: {
          syncedId: h.props.route.search['ramka-photo'] ?? null,
          interceptedId: h.props.route.search['ramka-route'] ?? null,
          sameDocument,
        },
        onEmit: (event) => Message.Routing({ event }),
      }),
      EditorialExamples(h, { key: 'editorial', props: {} }),
      ModelExamples(h, { key: 'models' }),
    ),
})
