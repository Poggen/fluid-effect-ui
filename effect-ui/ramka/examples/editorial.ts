/* @license Ramka editorial examples, adapted to Effect UI. MIT. Copyright (c) 2026 Artur Bień. */
import { Component, Mount } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Effect, Schema, Stream } from 'effect'
import { Lightbox } from '../src/gallery/index.js'
import { attachments, films } from './upstream/editorial-media.js'
import {
  lightboxChromeButton,
  lightboxChromeButtonGroup,
  lightboxChromeButtonSegment,
  lightboxChromeSegmentDivider,
} from './chrome-classes.js'

/** Playback follows the completed-open phase, and the owner always pauses on release. */
const ObserveEditorialVideo = Mount.make(
  'Ramka/EditorialVideo',
  { args: { ready: Schema.Boolean } },
  (video: HTMLVideoElement, initial, changes) =>
    Effect.gen(function* () {
      const stop = () => {
        video.pause()
        video.currentTime = 0
      }
      const synchronize = ({ ready }: { readonly ready: boolean }) =>
        Effect.sync(() => {
          if (ready) {
            video.muted = true
            void video.play().catch(() => undefined)
          } else stop()
        })
      yield* Effect.addFinalizer(() => Effect.sync(stop))
      yield* synchronize(initial)
      yield* Stream.runForEach(changes, synchronize)
      return Component.noop
    }),
)

const offsets = [
  { x: 0, y: 0, rotate: 0 },
  { x: 10, y: -4, rotate: 2 },
  { x: -12, y: 8, rotate: -6 },
]

export const EditorialExamples = Html.component({
  name: 'RamkaEditorialExamples',
  props: Schema.Struct({
    only: Schema.optionalKey(Schema.Literals(['text-message', 'film-trailers'])),
  }),
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) => {
    const icon = (name: 'close' | 'zoomIn' | 'zoomOut') =>
      h.svg
        .attrs({
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '2.25',
          'stroke-linecap': 'round',
          'aria-hidden': 'true',
        })
        .class('h-4 w-4')
        .children(
          name === 'close' ? null : h.circle.attrs({ cx: '10', cy: '10', r: '7' }),
          h.path.attr('d', name === 'close' ? 'M18 6 6 18m0-12 12 12' : 'M21 21l-4.35-4.35M7 11h6'),
          name === 'zoomIn' ? h.path.attr('d', 'M10 8v6') : null,
        )
    const code = (label: string) =>
      h.code
        .class('rounded bg-neutral-100 px-1 py-0.5 text-xs ramka-dark:bg-neutral-800')
        .children(label)
    const gallery = (film?: (typeof films)[number]) => {
      const items = film
        ? [
            {
              id: film.id,
              src: film.poster,
              thumb: film.poster,
              alt: film.title,
              caption: film.title,
              width: film.width,
              height: film.height,
            },
          ]
        : attachments
      const label = film?.title ?? 'Message attachments'
      return Lightbox(h, {
        key: film?.id ?? 'text-message',
        props: {
          id: film ? `film-${film.id}` : 'text-message',
          items,
          options: {
            viewTransition: 'default',
            ...(film ? {} : { morphTo: 'origin' }),
          },
          label,
          carouselLabel: label,
          thumbnailsLabel: 'Photo thumbnails',
          closeLabel: 'Close',
        },
        view: (g) => {
          const thumbnailStrip = () =>
            g
              .thumbnailStrip(h.div)
              .class('pointer-events-auto lightbox-demo-thumbnail-strip hidden md:block')
              .children(
                g
                  .thumbnailStripTrack()(h.div)
                  .children(
                    items.map((item, index) =>
                      g
                        .thumbnail(
                          index,
                          item.alt,
                        )(h.button)
                        .key(item.id)
                        .children(
                          h.img.attrs({
                            src: item.thumb,
                            alt: item.alt,
                            loading: 'lazy',
                            draggable: 'false',
                          }),
                        ),
                    ),
                  ),
                h.span.class('lightbox-demo-thumbnail-strip-indicator').attr('aria-hidden', 'true'),
              )
          const trigger = film
            ? g
                .trigger(
                  0,
                  undefined,
                  'close',
                )(h.button)
                .class(
                  'group block w-full cursor-pointer rounded-xl border-none bg-transparent p-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4',
                )
                .children(
                  h.div
                    .attr('data-ramka-morph', '')
                    .class('relative overflow-hidden rounded-xl')
                    .children(
                      h.img
                        .attrs({
                          src: film.poster,
                          alt: film.title,
                          loading: 'lazy',
                        })
                        .class('block aspect-[2/3] w-full rounded-xl object-cover'),
                      h.div
                        .class(
                          'pointer-events-none absolute inset-0 flex items-center justify-center rounded-xl bg-black/25 opacity-0 transition-opacity duration-200 group-hover:opacity-100',
                        )
                        .children(
                          h.div
                            .class(
                              'flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-black',
                            )
                            .children(
                              h.svg
                                .attrs({
                                  'aria-hidden': 'true',
                                  viewBox: '0 0 24 24',
                                  fill: 'currentColor',
                                })
                                .class('h-5 w-5')
                                .children(h.path.attr('d', 'm6 3 14 9-14 9V3Z')),
                            ),
                        ),
                    ),
                  h.div
                    .class('px-0.5 pt-2.5')
                    .children(
                      h.div.class('text-sm font-medium leading-snug').children(film.title),
                      h.div
                        .class('text-xs text-muted-foreground')
                        .children(`${film.year} · ${film.genre}`),
                    ),
                )
            : h.div
                .class(
                  'flex min-h-[80vh] items-end justify-end rounded-2xl bg-neutral-100 p-6 ramka-dark:bg-neutral-900',
                )
                .children(
                  h.div.class('flex max-w-[300px] flex-col items-end gap-3').children(
                    h.span
                      .class('text-[10px] font-medium uppercase tracking-[0.05em] text-neutral-500')
                      .children('Today at 11:11 AM'),
                    h.div
                      .class(
                        'rounded-[20px] rounded-br-[4px] bg-blue-500 px-4 py-2 text-sm font-medium text-white',
                      )
                      .children('some imgs'),
                    g
                      .trigger(
                        0,
                        undefined,
                        'close',
                      )(h.button)
                      .attr('aria-label', 'Open 3 attachments')
                      .class(
                        'relative block h-80 w-[260px] cursor-pointer rounded-2xl border-none bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-4',
                      )
                      .children(
                        h.div.class('absolute -inset-5').children(
                          attachments.map((item, index) => {
                            const offset = offsets[index] ?? {
                              x: 0,
                              y: 0,
                              rotate: 0,
                            }
                            return h.img
                              .attrs({
                                src: item.src,
                                alt: item.alt,
                                ...(index === 0
                                  ? {
                                      'data-ramka-morph': '',
                                      'data-ramka-image': '',
                                    }
                                  : {}),
                              })
                              .class(
                                'absolute block h-[280px] w-[200px] rounded-2xl object-cover shadow-[0_4px_20px_rgba(0,0,0,0.15)]',
                              )
                              .attr(
                                'style',
                                `left:50%;top:50%;transform:translate(-50%, -50%) translate(${offset.x}px, ${offset.y}px) rotate(${offset.rotate}deg);z-index:${attachments.length - index};`,
                              )
                          }),
                        ),
                      ),
                    h.div.class('flex items-center gap-2 text-xs text-neutral-500').children(
                      h.svg
                        .attrs({
                          'aria-hidden': 'true',
                          width: '16',
                          height: '16',
                          viewBox: '0 0 16 16',
                          fill: 'none',
                        })
                        .class('opacity-40')
                        .children(
                          h.path.attrs({
                            d: 'M2 3h4a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm4-2h4a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1Zm4 2h4a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1h-4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1ZM4.5 8h7a1.5 1.5 0 0 1 1.5 1.5v4a1.5 1.5 0 0 1-1.5 1.5h-7A1.5 1.5 0 0 1 3 13.5v-4A1.5 1.5 0 0 1 4.5 8Z',
                            stroke: 'currentColor',
                            'stroke-width': '1.2',
                          }),
                        ),
                      h.span.children('3 attachments'),
                    ),
                  ),
                )
          return g.root(h.div).children(
            trigger,
            g.present
              ? g.portal(h.div).children(
                  g
                    .content(h.dialog)
                    .class(
                      `lightbox-demo-content fixed inset-0 flex flex-col overscroll-contain bg-transparent outline-none${film ? ' lightbox-demo-content-solo' : ''}`,
                    )
                    .children(
                      g
                        .backdrop(h.div)
                        .class(
                          'lightbox-demo-backdrop lightbox-demo-backdrop-light ramka-dark:bg-black/90 fixed inset-0',
                        ),
                      h.div
                        .class(
                          'lightbox-demo-chrome-top lightbox-demo-chrome-hide absolute end-3 top-[calc(0.75rem+env(safe-area-inset-top,0px))] z-30 flex gap-2',
                        )
                        .children(
                          film
                            ? null
                            : h.div
                                .class(lightboxChromeButtonGroup)
                                .children(
                                  g
                                    .zoomOut(h.button)
                                    .class(lightboxChromeButtonSegment)
                                    .children(icon('zoomOut')),
                                  g
                                    .zoomIn(h.button)
                                    .class(
                                      `${lightboxChromeButtonSegment} ${lightboxChromeSegmentDivider}`,
                                    )
                                    .children(icon('zoomIn')),
                                ),
                          g.close(h.button).class(lightboxChromeButton).children(icon('close')),
                        ),
                      g.stage(h.div).children(
                        g
                          .slides(h.div)
                          .class(
                            'lightbox-demo-slides flex-1 gap-5 [--lightbox-ssr-slide-gap:1.25rem] [&::-webkit-scrollbar]:hidden md:gap-0 md:[--lightbox-ssr-slide-gap:0px]',
                          )
                          .children(
                            items.map((item, index) =>
                              g
                                .slide(index)(h.div)
                                .key(item.id)
                                .class('lightbox-demo-slide-pad h-full')
                                .children(
                                  g
                                    .item(index)(h.div)
                                    .children(
                                      g
                                        .zoom(index)(h.div)
                                        .children(
                                          g
                                            .transform(index)(h.div)
                                            .children(
                                              g
                                                .media(index)(h.div)
                                                .class(
                                                  film
                                                    ? 'overflow-hidden rounded-xl'
                                                    : 'overflow-hidden rounded-none md:rounded-lg',
                                                )
                                                .children(
                                                  film
                                                    ? [
                                                        h.video
                                                          .attrs({
                                                            src: film.video,
                                                            poster: film.poster,
                                                            width: String(film.width),
                                                            height: String(film.height),
                                                            controls: '',
                                                            playsinline: '',
                                                            muted: '',
                                                            preload: 'metadata',
                                                            'data-play-ready': String(
                                                              g.phase === 'Open',
                                                            ),
                                                          })
                                                          .onMount(
                                                            ObserveEditorialVideo({
                                                              ready: g.phase === 'Open',
                                                            }),
                                                          )
                                                          .class('h-full w-full object-cover')
                                                          .children(
                                                            h.a
                                                              .attr('href', film.video)
                                                              .children(`Watch ${film.title}`),
                                                          ),
                                                        // Source transition runtime finds this declarative poster instead of injecting one.
                                                        h.img
                                                          .attrs({
                                                            src: film.poster,
                                                            alt: '',
                                                            'aria-hidden': 'true',
                                                          })
                                                          .class(
                                                            'pointer-events-none absolute inset-0 opacity-0',
                                                          ),
                                                      ]
                                                    : h.img
                                                        .attrs({
                                                          src: item.src,
                                                          alt: item.alt,
                                                          width: String(item.width),
                                                          height: String(item.height),
                                                          loading: 'eager',
                                                          draggable: 'false',
                                                        })
                                                        .class('select-none'),
                                                ),
                                            ),
                                        ),
                                    ),
                                ),
                            ),
                            film
                              ? null
                              : h.div
                                  .class(
                                    'lightbox-demo-strip-dock lightbox-demo-chrome-hide lightbox-demo-zoom-hide hidden md:block',
                                  )
                                  .children(thumbnailStrip()),
                          ),
                      ),
                      h.div
                        .class(
                          `lightbox-demo-chrome-bottom lightbox-demo-chrome-hide${film ? ' lightbox-demo-chrome-bottom-solo' : ''} pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col items-center px-3 ${film ? 'gap-3 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]' : 'pb-[calc(1rem+env(safe-area-inset-bottom,0px))] md:pb-[calc(6.875rem+env(safe-area-inset-bottom,0px))]'}`,
                        )
                        .children(
                          g
                            .caption(h.div)
                            .class(
                              'block max-w-full truncate text-[13px] font-medium leading-tight text-neutral-900 ramka-dark:text-neutral-50',
                            )
                            .children(film?.title ?? ''),
                          film
                            ? null
                            : g
                                .counter(h.div)
                                .class(
                                  'text-[11px] leading-tight tabular-nums text-neutral-500 ramka-dark:text-neutral-400 md:sr-only',
                                )
                                .children(`${g.index + 1} of ${items.length}`),
                        ),
                    ),
                )
              : null,
          )
        },
      })
    }
    return h.div
      .class('space-y-16')
      .children(
        h.props.only === 'film-trailers'
          ? null
          : h.section
              .id('text-message')
              .children(
                h.header
                  .class('mb-10')
                  .children(
                    h.h2
                      .class(
                        'text-balance text-4xl font-semibold tracking-tight text-neutral-900 ramka-dark:text-neutral-50',
                      )
                      .children('Text message'),
                    h.p
                      .class(
                        'mt-4 max-w-2xl text-pretty text-[15px] leading-7 text-neutral-500 ramka-dark:text-neutral-400',
                      )
                      .children(
                        'A single ',
                        code('Trigger'),
                        ' wraps an entire stack of attachments. Paired with ',
                        code("morphTo: 'origin'"),
                        ', the close animation always returns to the stack no matter which attachment is active.',
                      ),
                  ),
                gallery(),
              ),
        h.props.only === 'text-message'
          ? null
          : h.section
              .id('film-trailers')
              .children(
                h.header
                  .class('mb-10')
                  .children(
                    h.h2
                      .class(
                        'text-balance text-4xl font-semibold tracking-tight text-neutral-900 ramka-dark:text-neutral-50',
                      )
                      .children('Film trailers'),
                    h.p
                      .class(
                        'mt-4 max-w-2xl text-pretty text-[15px] leading-7 text-neutral-500 ramka-dark:text-neutral-400',
                      )
                      .children(
                        'Each poster is its own ',
                        code('Lightbox'),
                        ' with a single-item gallery and video media. ',
                        code("crossfade: 'close'"),
                        ' hard-cuts the open morph into the video and dissolves the live frame back into the poster on close. Video autoplays (muted) only after ',
                        code("phase === 'Open'"),
                        '.',
                      ),
                  ),
                h.div
                  .class('max-w-3xl')
                  .children(
                    h.div
                      .class('py-5')
                      .children(
                        h.div
                          .class(
                            'text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground',
                          )
                          .children('Now Streaming'),
                        h.h3
                          .class('mt-1 text-2xl font-semibold tracking-tight')
                          .children('Blender Open Movies'),
                        h.p
                          .class('mt-2 max-w-md text-sm text-muted-foreground')
                          .children(
                            'Four Creative Commons shorts from the Blender Foundation. Click any poster to watch fullscreen.',
                          ),
                      ),
                    h.div
                      .class('grid grid-cols-2 gap-5 sm:grid-cols-3')
                      .children(films.map((film) => gallery(film))),
                  ),
              ),
      )
  },
})
