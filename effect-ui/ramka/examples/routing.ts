/* @license Ramka routing examples, adapted to Effect UI. MIT. Copyright (c) 2026 Artur Bień. */
import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema, Stream } from 'effect'
import { Lightbox, LightboxEvent } from '../src/gallery/index.js'
import { routePhotos, interceptedPhotos } from './routing-media.js'
import {
  lightboxChromeButton,
  lightboxChromeButtonGroup,
  lightboxChromeButtonSegment,
  lightboxChromeSegmentDivider,
} from './chrome-classes.js'

export const RoutingExample = Schema.Literals(['url-synced-state', 'intercepted-routes'])
export const RoutingProps = Schema.Struct({
  syncedId: Schema.NullOr(Schema.String),
  interceptedId: Schema.NullOr(Schema.String),
  sameDocument: Schema.Boolean,
})
export const RoutingEvent = UiSchema.TaggedEnum({
  NavigateRequested: { example: RoutingExample, id: Schema.NullOr(Schema.String) },
  CloseCompleted: { example: RoutingExample },
})
const Message = UiSchema.TaggedEnum({
  RouteChanged: { id: Schema.NullOr(Schema.String) },
  GalleryEvent: { example: RoutingExample, event: LightboxEvent },
})
export const routingPhotoHref = (example: typeof RoutingExample.Type, id: string | null) =>
  `/ramka/lightbox${id === null ? '' : `?${example === 'url-synced-state' ? 'ramka-photo' : 'ramka-route'}=${encodeURIComponent(id)}`}#ramka-${example}-heading`

// Props are owned by Router; clear a completed local close when its address is retired.
const ObserveRoutingState = Mount.makeStream(
  'Ramka/RoutingState',
  { args: { id: Schema.NullOr(Schema.String) } },
  (_node: HTMLElement, _initial, changes) =>
    Stream.map(changes, ({ id }) => Message.RouteChanged({ id })),
)
const options = {
  loop: true,
  viewTransition: 'default',
  scrollTriggerIntoView: [
    { type: 'onChange', behavior: 'instant' },
    { type: 'onOpenComplete', behavior: 'instant' },
  ],
} as const

/** Router owns the address and history; each Lightbox owns its scoped interaction runtime. */
export const RoutingExamples = Html.component({
  name: 'RamkaRoutingExamples',
  props: RoutingProps,
  model: Schema.Struct({ closingIntercepted: Schema.Boolean }),
  message: Message,
  events: RoutingEvent,
  restore: false,
}).make({
  init: () => ({ closingIntercepted: false }),
  update: {
    RouteChanged: ($, { id }) => (id === null ? $.evolve({ closingIntercepted: false }) : $.model),
    GalleryEvent: ($, { example, event }) => {
      const items = example === 'url-synced-state' ? routePhotos : interceptedPhotos
      const id = example === 'url-synced-state' ? $.props.syncedId : $.props.interceptedId
      switch (event._tag) {
        case 'Changed':
        case 'OpenChanged': {
          const selected = event._tag === 'Changed' ? (items[event.index]?.id ?? null) : id
          return $.evolve(
            example === 'intercepted-routes' ? { closingIntercepted: !event.open } : {},
          ).emit(RoutingEvent.NavigateRequested({ example, id: event.open ? selected : null }))
        }
        case 'ValueChanged':
          return $.emit(
            RoutingEvent.NavigateRequested({ example, id: items[event.index]?.id ?? null }),
          )
        case 'OpenChangeCompleted':
          return event.open ? $.model : $.emit(RoutingEvent.CloseCompleted({ example }))
        case 'ZoomChanged':
        case 'Failed':
          return $.model
      }
    },
  },
  view: (h, model) =>
    h.div.onMount(ObserveRoutingState({ id: h.props.interceptedId })).children(
      RoutingExample.literals.map((example) => {
        const synced = example === 'url-synced-state'
        const items = synced ? routePhotos : interceptedPhotos
        const id = synced ? h.props.syncedId : h.props.interceptedId
        const index = items.findIndex((item) => item.id === id)
        const standalone = !synced && !h.props.sameDocument ? items[index] : undefined
        const title = synced ? 'URL-synced state' : 'Intercepted routes'
        const glyph = (name: 'close' | 'previous' | 'next' | 'zoomIn' | 'zoomOut') =>
          h.svg
            .attrs({
              viewBox: '0 0 24 24',
              fill: 'none',
              stroke: 'currentColor',
              'stroke-width': '2.25',
              'stroke-linecap': 'round',
              'stroke-linejoin': 'round',
              'aria-hidden': 'true',
            })
            .class('h-4 w-4')
            .children(
              name === 'zoomIn' || name === 'zoomOut'
                ? h.circle.attrs({ cx: '10', cy: '10', r: '7' })
                : null,
              {
                close: ['M18 6 6 18', 'm6 6 12 12'],
                previous: ['m15 18-6-6 6-6'],
                next: ['m9 18 6-6-6-6'],
                zoomIn: ['M21 21l-4.35-4.35', 'M7 11h6', 'M10 8v6'],
                zoomOut: ['M21 21l-4.35-4.35', 'M7 11h6'],
              }[name].map((d) => h.path.attr('d', d)),
            )
        return h.section
          .attr('aria-label', title)
          .class('mt-10')
          .children(
            h.h3
              .id(`ramka-${example}-heading`)
              .class('mb-3 text-2xl font-semibold tracking-tight')
              .children(title),
            h.p
              .class(
                'mb-6 max-w-3xl text-[13px] leading-6 text-neutral-500 ramka-dark:text-neutral-400',
              )
              .children(
                synced
                  ? 'Every photo in this masonry wall has its own URL. Tapping a tile opens the viewer and adds the photo to the address. Swiping updates that same history entry, and Back returns to the gallery. Opening a photo URL directly renders the gallery with the lightbox already open on the server. Effect UI keeps the photo and viewer state in sync with the browser history.'
                  : 'Each photo has one URL and two presentations. Follow a link from the gallery to open a lightbox over the grid. Visit that URL directly or reload it to see a standalone photo. Browser Back returns to the gallery. Compare this with URL-synced state, which opens the same gallery and viewer on a direct visit.',
              ),
            standalone
              ? h.div
                  .class('max-w-4xl py-8')
                  .children(
                    h.a
                      .attr('href', routingPhotoHref(example, null))
                      .class(
                        'mb-8 inline-block text-[13px] text-neutral-500 ramka-dark:text-neutral-400 underline underline-offset-4',
                      )
                      .children('← Back to the gallery'),
                    h.figure.children(
                      h.img
                        .attrs({ src: standalone.src, alt: standalone.alt })
                        .class('block h-auto w-full rounded-2xl'),
                      h.figcaption
                        .class('mt-4 text-[15px] text-neutral-600')
                        .children(standalone.caption),
                    ),
                    h.p
                      .class(
                        'mt-8 max-w-2xl text-[13px] leading-6 text-neutral-500 ramka-dark:text-neutral-400',
                      )
                      .children(
                        'You hard-loaded this photo URL, so route interception did not apply and you got this standalone page instead of the lightbox over the grid — one URL, two presentations. Navigate back to the gallery and click the same photo to see the intercepted modal presentation.',
                      ),
                  )
              : Lightbox(h, {
                  key: example,
                  props: {
                    id: `ramka-${example}`,
                    items,
                    options,
                    open:
                      index >= 0 && (synced || (h.props.sameDocument && !model.closingIntercepted)),
                    value: Math.max(0, index),
                    label: 'Gallery photos',
                    carouselLabel: 'Gallery photos',
                  },
                  onEmit: (event) => Message.GalleryEvent({ example, event }),
                  view: (g) =>
                    g.root(h.div).children(
                      h.div
                        .class(
                          synced
                            ? 'max-w-2xl [container-type:inline-size]'
                            : 'grid max-w-2xl grid-cols-2 gap-4 sm:grid-cols-3',
                        )
                        .children(
                          synced
                            ? h.div
                                .class(
                                  'grid grid-flow-dense grid-cols-2 auto-rows-[var(--masonry-unit)] gap-x-[calc(var(--masonry-unit)*9)] [--masonry-unit:calc(100cqw/249)] sm:grid-cols-3 sm:[--masonry-unit:calc(100cqw/378)]',
                                )
                                .children(
                                  items.map((item, itemIndex) =>
                                    g
                                      .trigger(itemIndex)(h.button)
                                      .key(item.id)
                                      .class(
                                        'block w-full cursor-pointer overflow-hidden rounded-xl border-none bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-4',
                                      )
                                      .attr(
                                        'style',
                                        `grid-row-end:span ${Math.round((120 * item.height) / item.width) + 9};margin-bottom:calc(var(--masonry-unit)*9)`,
                                      )
                                      .children(
                                        h.img
                                          .attrs({
                                            src: item.thumb,
                                            alt: item.alt,
                                            loading: 'lazy',
                                          })
                                          .class(
                                            'block h-full w-full rounded-xl bg-neutral-100 object-cover transition duration-200 hover:opacity-90',
                                          ),
                                      ),
                                  ),
                                )
                            : items.map((item) =>
                                h.a
                                  .key(item.id)
                                  .attrs({
                                    href: routingPhotoHref(example, item.id),
                                    'data-ramka-photo-link': item.id,
                                  })
                                  .class(
                                    'block overflow-hidden rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4',
                                  )
                                  .children(
                                    h.img
                                      .attrs({ src: item.thumb, alt: item.alt, loading: 'lazy' })
                                      .class(
                                        'block aspect-square h-auto w-full rounded-xl bg-neutral-100 object-cover transition duration-200 hover:opacity-90',
                                      ),
                                  ),
                              ),
                        ),
                      g.present
                        ? g.portal(h.div).children(
                            g
                              .content(h.dialog)
                              .class(
                                'lightbox-demo-content fixed inset-0 flex flex-col overscroll-contain bg-transparent outline-none',
                              )
                              .children(
                                g
                                  .backdrop(h.div)
                                  .class(
                                    'lightbox-demo-backdrop fixed inset-0 bg-white ramka-dark:bg-black',
                                  ),
                                h.div
                                  .class(
                                    'lightbox-demo-chrome-top lightbox-demo-chrome-hide absolute end-3 top-[calc(0.75rem+env(safe-area-inset-top,0px))] z-30 flex gap-2',
                                  )
                                  .children(
                                    h.div
                                      .class(lightboxChromeButtonGroup)
                                      .children(
                                        g
                                          .zoomOut(h.button)
                                          .class(lightboxChromeButtonSegment)
                                          .children(glyph('zoomOut')),
                                        g
                                          .zoomIn(h.button)
                                          .class(
                                            `${lightboxChromeButtonSegment} ${lightboxChromeSegmentDivider}`,
                                          )
                                          .children(glyph('zoomIn')),
                                      ),
                                    g
                                      .close(h.button)
                                      .class(lightboxChromeButton)
                                      .children(glyph('close')),
                                  ),
                                g.stage(h.div).children(
                                  g
                                    .slides(h.div)
                                    .class(
                                      'lightbox-demo-slides flex-1 gap-5 [--lightbox-ssr-slide-gap:1.25rem] [&::-webkit-scrollbar]:hidden md:gap-0 md:[--lightbox-ssr-slide-gap:0px]',
                                    )
                                    .children(
                                      items.map((item, itemIndex) =>
                                        g
                                          .slide(itemIndex)(h.div)
                                          .key(item.id)
                                          .class('lightbox-demo-slide-pad h-full')
                                          .children(
                                            g
                                              .item(itemIndex)(h.div)
                                              .children(
                                                g
                                                  .zoom(itemIndex)(h.div)
                                                  .children(
                                                    g
                                                      .transform(itemIndex)(h.div)
                                                      .children(
                                                        g
                                                          .media(itemIndex)(h.div)
                                                          .class(
                                                            'overflow-hidden rounded-none after:pointer-events-none after:absolute after:inset-0 after:z-10 after:rounded-[inherit] md:rounded-lg md:after:shadow-[inset_0_0_0_0.5px_rgba(0,0,0,0.1)] md:ramka-dark:after:shadow-[inset_0_0_0_0.5px_rgba(255,255,255,0.12)]',
                                                          )
                                                          .children(
                                                            h.img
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
                                      h.div
                                        .class(
                                          'lightbox-demo-strip-dock lightbox-demo-chrome-hide lightbox-demo-zoom-hide hidden md:block',
                                        )
                                        .children(
                                          g
                                            .thumbnailStrip(h.div)
                                            .class(
                                              'pointer-events-auto lightbox-demo-thumbnail-strip hidden md:block',
                                            )
                                            .children(
                                              g
                                                .thumbnailStripTrack()(h.div)
                                                .children(
                                                  items.map((item, itemIndex) =>
                                                    g
                                                      .thumbnail(
                                                        itemIndex,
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
                                              h.span
                                                .class('lightbox-demo-thumbnail-strip-indicator')
                                                .attr('aria-hidden', 'true'),
                                            ),
                                        ),
                                    ),
                                ),
                                h.div
                                  .class(
                                    'lightbox-demo-chrome-bottom lightbox-demo-chrome-hide pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col items-center px-3 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] md:pb-[calc(6.875rem+env(safe-area-inset-bottom,0px))]',
                                  )
                                  .children(
                                    g
                                      .caption(h.div)
                                      .class(
                                        'block max-w-full truncate text-[13px] font-medium leading-tight text-neutral-900 ramka-dark:text-neutral-50',
                                      )
                                      .children(items[g.index]?.caption ?? ''),
                                    g
                                      .counter(h.div)
                                      .class(
                                        'text-[11px] leading-tight tabular-nums text-neutral-500 ramka-dark:text-neutral-400 md:sr-only',
                                      )
                                      .children(`${g.index + 1} of ${items.length}`),
                                  ),
                              ),
                          )
                        : null,
                    ),
                }),
          )
      }),
    ),
})
