/* @license Ramka Infinite Scroll example, adapted to Effect UI. MIT. Copyright (c) 2026 Artur Bień. */
import { Command, Mount, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Effect, Queue, Schema, Stream } from 'effect'
import { Lightbox, LightboxEvent } from '../src/gallery/index.js'
import { feedMedia } from './photo-media.js'
import {
  lightboxChromeButton,
  lightboxChromeButtonMd,
  lightboxChromeButtonGroup,
  lightboxChromeButtonSegment,
  lightboxChromeSegmentDivider,
} from './chrome-classes.js'

const Message = UiSchema.TaggedEnum({
  ReachedEnd: { count: Schema.Natural },
  ReceivedPage: { count: Schema.Natural },
  ObservedGallery: { event: LightboxEvent },
})
const FetchPage = Command.make(
  'Ramka/Examples/FetchPhotoPage',
  { args: { count: Schema.Natural } },
  ({ count }) =>
    Effect.sleep('800 millis').pipe(Effect.as(Message.ReceivedPage({ count: count + 12 }))),
)
const ObserveFeed = Mount.makeStream(
  'Ramka/Examples/ObservePhotoFeed',
  { args: { count: Schema.Natural } },
  (element: HTMLElement, { count }) =>
    Stream.callback<ReturnType<typeof Message.ReachedEnd>>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const observer = new IntersectionObserver(
            (entries) => {
              if (!entries.some((entry) => entry.isIntersecting)) return
              observer.disconnect()
              Queue.offerUnsafe(queue, Message.ReachedEnd({ count }))
            },
            { rootMargin: '800px 0px' },
          )
          observer.observe(element)
          return observer
        }),
        (observer) => Effect.sync(() => observer.disconnect()),
      ),
    ),
)

/** Infinite original photo feed: 12-image pages, scoped 800ms loads, and last-four modal prefetch. */
export const FeedExample = Html.component({
  name: 'RamkaFeedExample',
  props: Schema.Struct({
    headingClassName: Schema.optionalKey(Schema.String),
    frameClassName: Schema.optionalKey(Schema.String),
  }),
  model: Schema.Struct({ count: Schema.Natural, loading: Schema.Boolean }),
  message: Message,
}).make({
  init: () => ({ count: 12, loading: false }),
  update: ($, message) => {
    if (message._tag === 'ReceivedPage') return $.evolve({ count: message.count, loading: false })
    const shouldLoad =
      message._tag === 'ReachedEnd'
        ? message.count === $.model.count
        : (message.event._tag === 'Changed' || message.event._tag === 'ValueChanged') &&
          message.event.index >= $.model.count - 4
    return shouldLoad && !$.model.loading
      ? $.evolve({ loading: true }).run(FetchPage.make({ count: $.model.count }))
      : $.model
  },
  view: (h, model) => {
    const items = feedMedia(model.count)
    const icon = (direction: 'close' | 'previous' | 'next' | 'plus' | 'minus') =>
      h.svg
        .attrs({
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '2.25',
          'aria-hidden': 'true',
        })
        .class('h-4 w-4')
        .children(
          direction === 'plus' || direction === 'minus'
            ? h.circle.attrs({ cx: '10', cy: '10', r: '7' })
            : null,
          h.path.attr(
            'd',
            {
              close: 'M18 6 6 18M6 6l12 12',
              previous: 'm15 18-6-6 6-6',
              next: 'm9 18 6-6-6-6',
              plus: 'M5 12h14M12 5v14',
              minus: 'M5 12h14',
            }[direction],
          ),
        )
    return h.section
      .id('ramka-infinite-scroll')
      .attr('aria-label', 'Infinite scroll')
      .children(
        h.h2
          .class(h.props.headingClassName ?? 'mb-3 px-4 text-xl font-medium')
          .children('Infinite scroll'),
        h.div
          .class(
            'max-h-[calc(100svh-12rem)] overflow-y-auto overscroll-y-contain select-none bg-white ramka-dark:bg-black ' +
              (h.props.frameClassName ?? ''),
          )
          .children(
            h.div
              .class(
                'pointer-events-auto sticky top-0 z-30 flex shrink-0 items-center justify-between border-b border-black/[0.06] bg-white px-4 py-2.5 ramka-dark:border-white/[0.08] ramka-dark:bg-black',
              )
              .children(
                h.div
                  .class('flex flex-col')
                  .children(
                    h.span
                      .class(
                        'text-[19px] font-bold leading-6 tracking-tight text-neutral-900 ramka-dark:text-neutral-50',
                      )
                      .children('Feed'),
                    h.span
                      .class(
                        'text-[11px] font-medium leading-4 text-neutral-500 ramka-dark:text-neutral-400',
                      )
                      .children(`${model.count} photos loaded · scrolls forever`),
                  ),
              ),
            Lightbox(h, {
              key: 'infinite-scroll',
              props: {
                id: 'upstream-infinite-scroll',
                items,
                label: 'Feed photos',
                carouselLabel: 'Full-size photos',
                previousLabel: 'Previous photo',
                nextLabel: 'Next photo',
                options: {
                  loop: false,
                  maxZoom: 6,
                  preload: 2,
                  viewTransition: 'default',
                  scrollTriggerIntoView: [
                    { type: 'onChange', behavior: 'instant' },
                    { type: 'onOpenComplete', behavior: 'instant' },
                  ],
                },
              },
              onEmit: (event) => Message.ObservedGallery({ event }),
              view: (g) =>
                g.root(h.div).children(
                  h.div.class('grid grid-cols-3 gap-0.5 md:grid-cols-4 lg:grid-cols-5').children(
                    items.map((item, index) =>
                      g
                        .trigger(index)(h.button)
                        .key(item.id)
                        .class(
                          'relative block aspect-square cursor-pointer overflow-hidden rounded-none bg-transparent p-0 md:scroll-mt-16 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500',
                        )
                        .children(
                          h.img
                            .attrs({
                              src: item.thumb,
                              srcset: item.thumbSrcset,
                              sizes: '(min-width: 1024px) 20vw, (min-width: 768px) 25vw, 33vw',
                              decoding: 'async',
                              alt: item.alt,
                              loading: 'lazy',
                              width: String(item.width),
                              height: String(item.height),
                            })
                            .class('block size-full object-cover'),
                        ),
                    ),
                  ),
                  h.div
                    .key(String(model.count))
                    .class('flex items-center justify-center py-10')
                    .onMount(ObserveFeed({ count: model.count }))
                    .children(
                      h.span
                        .attr('aria-hidden', 'true')
                        .class(
                          `h-5 w-5 animate-spin motion-reduce:animate-none rounded-full border-2 border-neutral-400 border-t-transparent transition-opacity ${model.loading ? 'opacity-100' : 'opacity-0'}`,
                        ),
                    ),
                  g.present
                    ? g.portal(h.div).children(
                        g
                          .content(h.dialog)
                          .class(
                            'lightbox-demo-content lightbox-demo-content-solo fixed inset-0 flex flex-col overscroll-contain bg-transparent outline-none',
                          )
                          .children(
                            g
                              .backdrop(h.div)
                              .class(
                                'lightbox-demo-backdrop bg-white ramka-dark:bg-black fixed inset-0',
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
                                      .children(icon('minus')),
                                    g
                                      .zoomIn(h.button)
                                      .class(
                                        `${lightboxChromeButtonSegment} ${lightboxChromeSegmentDivider}`,
                                      )
                                      .children(icon('plus')),
                                  ),
                                g
                                  .close(h.button)
                                  .class(lightboxChromeButton)
                                  .children(icon('close')),
                              ),
                            g.stage(h.div).children(
                              g
                                .slides(h.div)
                                .class('lightbox-demo-slides flex-1 gap-5 md:gap-0')
                                .children(
                                  items.map((item, index) =>
                                    g
                                      .slide(index)(h.div)
                                      .key(item.id)
                                      .class('lightbox-demo-slide-pad h-full')
                                      .children(
                                        g.itemVisible(index, 2)
                                          ? g
                                              .item(
                                                index,
                                                `${index + 1} of ${items.length}`,
                                              )(h.div)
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
                                                            'overflow-hidden rounded-none md:rounded-lg',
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
                                              )
                                          : null,
                                      ),
                                  ),
                                ),
                            ),
                            h.div
                              .class(
                                'lightbox-demo-chrome-hide absolute start-3 top-1/2 z-30 -translate-y-1/2',
                              )
                              .children(
                                g
                                  .previous(h.button)
                                  .class(lightboxChromeButtonMd)
                                  .children(icon('previous')),
                              ),
                            h.div
                              .class(
                                'lightbox-demo-chrome-hide absolute end-3 top-1/2 z-30 -translate-y-1/2',
                              )
                              .children(
                                g
                                  .next(h.button)
                                  .class(lightboxChromeButtonMd)
                                  .children(icon('next')),
                              ),
                            h.div
                              .class(
                                'lightbox-demo-chrome-bottom lightbox-demo-chrome-hide pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col items-center gap-2 px-3 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]',
                              )
                              .children(
                                g
                                  .counter(h.div)
                                  .class(
                                    'text-[11px] leading-tight tabular-nums text-neutral-500 ramka-dark:text-neutral-400',
                                  )
                                  .children(`${g.index + 1} of ${items.length}`),
                                h.div
                                  .attrs({ 'aria-hidden': !model.loading ? 'true' : 'false' })
                                  .class(
                                    `flex items-center gap-1.5 rounded-full bg-black/[0.05] px-2.5 py-1 text-[11px] font-medium text-neutral-600 transition-opacity ramka-dark:bg-white/[0.09] ramka-dark:text-neutral-300 ${model.loading ? 'opacity-100' : 'opacity-0'}`,
                                  )
                                  .children('Loading more photos'),
                              ),
                          ),
                      )
                    : null,
                ),
            }),
          ),
      )
  },
})
