import { Command, Component, Router, Subscription, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { CodeBlock } from './highlighted-code'
import { Tabs } from '@effect-ui-visuals/fluid/tabs'
import { Effect, Schema, Stream } from 'effect'
import { CuratedGrid } from '../../ramka/examples/curated-grid'
import { EditorialExamples } from '../../ramka/examples/editorial'
import { FeedExample } from '../../ramka/examples/feed'
import { ModelExamples } from '../../ramka/examples/models'
import { PhotoExamples, photoEnvironmentLayer } from '../../ramka/examples/photos'
import { photoMedia } from '../../ramka/examples/photo-media'
import { RoutingEvent, RoutingExamples } from '../../ramka/examples/routing'
import { ShareableAlbumEvent, ShareableAlbums } from '../../ramka/examples/shareable-albums'
import { SharedLightbox } from '../../ramka/examples/shared-lightbox'
import {
  componentDocArticle,
  componentDocFrame,
  componentDocHeader,
  componentDocInstall,
} from './component-docs'
import { componentApi } from './component-api'
import { Appearance } from './preferences'
import { PhotoLightbox } from './ramka-lightbox-example'
import lightboxSource from './ramka-lightbox-example.ts?raw'
import { Routes } from './routes'

const Photos = Component.provide(PhotoExamples, photoEnvironmentLayer)

const photos = photoMedia.slice(0, 3)
const lightboxCode = lightboxSource
  .replace(
    '@effect-ui-visuals/ramka/gallery.css',
    './vendor/effect-ui/ramka/src/gallery/styles.css',
  )
  .replace('@effect-ui-visuals/ramka/gallery', './vendor/effect-ui/ramka/src/gallery/index')

const Tab = Schema.Literals(['Preview', 'Code'])
const Message = UiSchema.TaggedEnum({
  Selected: { tab: Tab },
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
  props: Schema.Struct({ route: Routes.cases.Gallery, appearance: Appearance }),
  model: Schema.Struct({ sameDocument: Schema.Boolean, tab: Tab }),
  message: Message,
  restore: false,
}).make({
  init: () => ({ sameDocument: false, tab: 'Preview' }),
  subscriptions: () => [ObserveLocation],
  update: {
    Selected: ($, { tab }) => $.evolve({ tab }),
    LocationChanged: ($, { sameDocument }) => $.evolve({ sameDocument }),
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
  view: (h, { sameDocument, tab }) => {
    const { route, appearance } = h.props
    const galleryPreview = {
      headingClassName: 'mb-2 text-site-title text-foreground leading-none font-semibold',
      frameClassName: componentDocFrame(appearance.shape),
    }
    return h.article.class(componentDocArticle).children(
      componentDocHeader(h, 'Lightbox', 'lightbox', appearance, 'ramka'),
      componentDocInstall(h, 'Lightbox', appearance, 'ramka'),
      h.section
        .attr('aria-labelledby', 'specimen-lightbox-basic')
        .class('mt-6 flex min-w-0 flex-col gap-2')
        .children(
          h.h2
            .id('specimen-lightbox-basic')
            .class('text-site-title text-foreground leading-none font-semibold')
            .children('Basic'),
          h.div.class(componentDocFrame(appearance.shape)).children(
            Tabs(h, {
              key: 'lightbox-preview',
              ariaLabel: 'Preview mode',
              value: tab,
              keepMounted: true,
              activateOnFocus: true,
              shape: appearance.shape,
              size: appearance.size,
              className: 'mx-0 my-0 border-b border-border/60 px-3 py-3',
              onSelected: (value) =>
                Message.Selected({ tab: value === 'Code' ? 'Code' : 'Preview' }),
              items: [
                {
                  value: 'Preview',
                  label: 'Preview',
                  panel: h.div
                    .class('p-6')
                    .children(PhotoLightbox(h, 'ramka-basic-lightbox', photos)),
                },
                {
                  value: 'Code',
                  label: 'Code',
                  panel: h.div.children(
                    tab === 'Code' &&
                      CodeBlock(h, {
                        id: 'lightbox-basic-example-source',
                        label: 'Example source',
                        language: 'typescript',
                        code: lightboxCode,
                        hideHeader: true,
                        shape: appearance.shape,
                        size: appearance.size,
                      }),
                  ),
                },
              ],
            }),
          ),
        ),
      componentApi(h, 'lightbox'),
      h.div.class('mt-6 flex min-w-0 flex-col gap-14').children(
        Photos(h, { key: 'photos', props: galleryPreview }),
        CuratedGrid(h, { key: 'curated-grid' }),
        ShareableAlbums(h, {
          key: 'shareable-albums',
          props: { photoId: route.search.photo ?? null },
          onEmit: (event) => Message.Album({ event }),
        }),
        SharedLightbox(h, { key: 'shared-lightbox' }),
        FeedExample(h, { key: 'feed', props: galleryPreview }),
        RoutingExamples(h, {
          key: 'routing',
          props: {
            syncedId: route.search['ramka-photo'] ?? null,
            interceptedId: route.search['ramka-route'] ?? null,
            sameDocument,
          },
          onEmit: (event) => Message.Routing({ event }),
        }),
        EditorialExamples(h, { key: 'editorial', props: {} }),
        ModelExamples(h, { key: 'models' }),
      ),
    )
  },
})
