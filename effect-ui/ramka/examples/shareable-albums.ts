/* @license Ramka Shareable Albums example, adapted to Effect UI. MIT. Copyright (c) 2026 Artur Bień. */
import { Head, UiSchema } from '@effect/ui'
import { Html, HtmlHead } from '@effect/ui/html'
import { Schema } from 'effect'
import { LightboxEvent } from '../src/gallery/index.js'
import { triggerFocusClass } from './chrome-classes.js'
import { GroupedGallery, groupAvatar, groupedTrigger } from './grouped-gallery.js'
import { albums, findPhoto } from './shareable-albums-data.js'

export const ShareableAlbumEvent = UiSchema.TaggedEnum({
  PhotoChanged: { id: Schema.NullOr(Schema.String) },
})
const Message = UiSchema.TaggedEnum({
  Gallery: { event: LightboxEvent },
})

const configuredOrigin: unknown = import.meta.env.VITE_REGISTRY_ORIGIN
const showcaseOrigin =
  typeof configuredOrigin === 'string' ? configuredOrigin : 'https://fluid-effect-ui.vercel.app'
const tileCorners = ['rounded-l-xl', 'rounded-tr-xl', 'rounded-br-xl']
const visibleTiles = tileCorners.length

export const ShareableAlbums = Html.component({
  name: 'RamkaShareableAlbums',
  props: Schema.Struct({ photoId: Schema.NullOr(Schema.String) }),
  events: ShareableAlbumEvent,
  message: Message,
  model: Schema.NullOr(Schema.String),
  restore: false,
}).make({
  init: ({ props }) => props.photoId,
  head: ({ props }) => {
    const selected = findPhoto(props.photoId)
    if (!selected) return []
    const { photo, album } = selected
    const caption = `${photo.caption} · ${album.title} — Shareable albums example`
    return [
      Head.title(`${caption} · Effect UI Visuals`),
      HtmlHead.meta({
        name: 'description',
        content: `${photo.alt}, from ${album.title} by ${album.author.name}.`,
      }),
      HtmlHead.meta({ property: 'og:title', content: caption }),
      HtmlHead.meta({ property: 'og:description', content: photo.alt }),
      HtmlHead.meta({ property: 'og:image', content: new URL(photo.src, showcaseOrigin).href }),
      HtmlHead.meta({ property: 'og:image:width', content: String(photo.width) }),
      HtmlHead.meta({ property: 'og:image:height', content: String(photo.height) }),
      HtmlHead.meta({ property: 'og:image:alt', content: photo.alt }),
      HtmlHead.meta({ name: 'twitter:card', content: 'summary_large_image' }),
    ]
  },

  update: {
    Gallery: ($, { event }) => {
      if (event._tag === 'Changed' && event.itemId !== undefined)
        return $.set(event.itemId).emit(ShareableAlbumEvent.PhotoChanged({ id: event.itemId }))
      if (event._tag === 'OpenChanged' && !event.open)
        return $.set($.props.photoId ?? $.model).emit(
          ShareableAlbumEvent.PhotoChanged({ id: null }),
        )
      if (event._tag === 'ValueChanged') {
        const album = findPhoto($.props.photoId ?? $.model)?.album
        const photo = album?.photos[event.index]
        if (photo) return $.set(photo.id).emit(ShareableAlbumEvent.PhotoChanged({ id: photo.id }))
      }
      return $.model
    },
  },
  view: (h, previousPhoto) => {
    const selected = findPhoto(h.props.photoId)
    const retained = selected ?? findPhoto(previousPhoto)
    const index = retained?.album.photos.findIndex(({ id }) => id === retained.photo.id) ?? 0
    return h.section
      .id('ramka-shareable-albums-heading')
      .attr('aria-label', 'Shareable albums')
      .children(
        h.h3.class('mb-3 text-2xl font-semibold tracking-tight').children('Shareable albums'),
        h.p
          .class(
            'mb-6 max-w-3xl text-[13px] leading-6 text-neutral-500 ramka-dark:text-neutral-400',
          )
          .children(
            'Every photo in this journal has its own link, and all six albums share one lightbox. Open a photo, copy its link, or reload. Back and Forward follow the photo links across albums.',
          ),
        GroupedGallery(h, {
          key: 'shareable-albums-viewer',
          props: {
            gallery: 'albums',
            items: retained?.album.photos ?? [],
            open: selected !== undefined,
            value: Math.max(0, index),
          },
          onEmit: (event) => Message.Gallery({ event }),
          slots: {
            feed: h.div.class('flex max-w-2xl flex-col gap-10').children(
              albums.map((album) => {
                const hidden = album.photos.slice(visibleTiles)
                return h.article.key(album.id).children(
                  h.header
                    .class('mb-3 flex items-center gap-3')
                    .children(
                      groupAvatar(h, album.author, 'medium'),
                      h.div
                        .class('min-w-0 leading-tight')
                        .children(
                          h.div
                            .class(
                              'text-sm font-semibold text-neutral-900 ramka-dark:text-neutral-50',
                            )
                            .children(album.title),
                          h.div
                            .class('text-xs text-neutral-500 ramka-dark:text-neutral-400')
                            .children(`${album.author.name} · ${album.location} · ${album.posted}`),
                        ),
                    ),
                  h.div.class('grid h-64 grid-cols-3 grid-rows-2 gap-1 sm:h-80').children(
                    album.photos.slice(0, visibleTiles).map((photo, tile) => {
                      const overflow = tile === visibleTiles - 1 && hidden.length > 0
                      const corner = tileCorners[tile]
                      return h.button
                        .key(photo.id)
                        .attrs({
                          ...groupedTrigger(
                            'albums',
                            photo.id,
                            tile,
                            overflow ? hidden.map(({ id }) => id) : [],
                          ),
                          'aria-label': `Open ${photo.caption}${overflow ? `, ${hidden.length} more` : ''}`,
                        })
                        .class(
                          'relative block scroll-my-12 cursor-pointer overflow-hidden border-none bg-neutral-200 p-0 ramka-dark:bg-neutral-800',
                          tile === 0 && 'col-span-2 row-span-2',
                          corner,
                          triggerFocusClass,
                        )
                        .children(
                          h.img
                            .attrs({
                              src: photo.thumb,
                              srcset: photo.thumbSrcset,
                              sizes:
                                tile === 0
                                  ? '(min-width: 672px) 448px, 66vw'
                                  : '(min-width: 672px) 224px, 33vw',
                              alt: '',
                              loading: 'lazy',
                              'data-ramka-morph': '',
                            })
                            .class('block size-full object-cover', corner),
                          overflow
                            ? h.span
                                .class(
                                  'pointer-events-none absolute inset-0 flex items-center justify-center bg-black/45 text-2xl font-semibold text-white',
                                )
                                .children(`+${hidden.length}`)
                            : null,
                        )
                    }),
                  ),
                )
              }),
            ),
          },
        }),
      )
  },
})
