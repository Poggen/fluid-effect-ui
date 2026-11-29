/* @license Ramka examples, MIT. Copyright (c) 2026 Artur Bień. */
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Lightbox } from '../src/gallery/index.js'
import { triggerFocusClass } from './chrome-classes.js'
import { photoViewer } from './photo-viewer.js'
import { coverPhotoIds, hostAvatar, listingPhotos } from './upstream/curated-grid-data.js'

const coverIds = new Set<string>(coverPhotoIds)
const photos = listingPhotos.map((photo) => ({ ...photo, thumb: photo.src }))
const coverTiles = coverPhotoIds.flatMap((id, position) => {
  const index = photos.findIndex((photo) => photo.id === id)
  const photo = photos[index]
  return photo ? [{ photo, index, position }] : []
})
const overflowIds = photos.filter((photo) => !coverIds.has(photo.id)).map(({ id }) => id)
const corners = [
  'rounded-t-xl md:rounded-tr-none md:rounded-l-xl',
  '',
  'md:rounded-tr-xl',
  'rounded-bl-xl md:rounded-bl-none',
  'rounded-br-xl',
]
const options = {
  loop: true,
  viewTransition: 'default',
  scrollTriggerIntoView: [
    { type: 'onChange', behavior: 'instant' },
    { type: 'onOpenComplete', behavior: 'instant' },
  ],
} as const
const amenities = [
  [
    'M2 12c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2M2 18c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2',
    'Heated infinity pool',
  ],
  ['M3 18v-7m18 7v-7M3 15h18M5 11V6h14v5M7 11v-1h4v1m2 0v-1h4v1', 'Primary suite with sea view'],
  [
    'M3 12h18v2a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5v-2Zm3 7-1 2m13-2 1 2M6 12V5a2 2 0 0 1 4 0',
    'Freestanding soaking tub',
  ],
  [
    'M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0m-4 4h.01',
    'Fast wifi, 600 Mbps',
  ],
  [
    'M16 20v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m14-6a4 4 0 0 1 3 4v2M14 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0m3-4a4 4 0 0 1 0 8',
    'Great for families',
  ],
] as const

export const CuratedGrid = Html.component({
  name: 'RamkaCuratedGrid',
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) => {
    const icon = (d: string, className: string, fill = 'none') =>
      h.svg
        .attrs({
          viewBox: '0 0 24 24',
          fill,
          stroke: 'currentColor',
          'stroke-width': '1.75',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'aria-hidden': 'true',
        })
        .class(className)
        .children(h.path.attr('d', d))
    const separator = (className: string) =>
      h.hr.class(`border-neutral-200 ramka-dark:border-neutral-800 ${className}`)
    const code = (value: string) =>
      h.code
        .class('rounded bg-neutral-100 px-1 py-0.5 text-xs ramka-dark:bg-neutral-800')
        .children(value)
    return h.section
      .attr('aria-label', 'Curated grid')
      .class('mt-10')
      .children(
        h.h2.class('mb-3 text-2xl font-semibold tracking-tight').children('Curated grid'),
        h.p
          .class(
            'mb-6 max-w-3xl text-[13px] leading-6 text-neutral-500 ramka-dark:text-neutral-400',
          )
          .children(
            'A vacation-rental listing whose cover grid shows the host’s five picks out of a 21-photo tour. The five cover photos close onto their own tiles. The last tile lists every off-page photo in ',
            code('overflowItemIds'),
            ', so those photos close onto it with a crossfade.',
          ),
        Lightbox(h, {
          key: 'casa-alba-tour',
          props: {
            id: 'casa-alba-tour',
            items: photos,
            options,
            label: 'Casa Alba photo tour',
            carouselLabel: 'Casa Alba photos',
          },
          view: (g) =>
            g.root(h.div).children(
              h.div.class('max-w-4xl pb-6').children(
                h.div
                  .class('mb-4')
                  .children(
                    h.h3
                      .class(
                        'text-2xl font-semibold tracking-tight text-neutral-900 ramka-dark:text-neutral-50',
                      )
                      .children('Casa Alba, a whitewashed villa above the bay'),
                    h.div
                      .class(
                        'mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-neutral-600 ramka-dark:text-neutral-400',
                      )
                      .children(
                        h.span
                          .class(
                            'inline-flex items-center gap-1 font-medium text-neutral-900 ramka-dark:text-neutral-100',
                          )
                          .children(
                            icon(
                              'm12 3 2.8 5.7 6.3.9-4.55 4.44 1.07 6.26L12 17.4l-5.62 2.9 1.07-6.26L2.9 9.6l6.3-.9L12 3Z',
                              'size-3.5',
                              'currentColor',
                            ),
                            '4.96',
                          ),
                        h.span.class('underline underline-offset-2').children('128 reviews'),
                        h.span
                          .class('inline-flex items-center gap-1')
                          .children(
                            icon(
                              'M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
                              'size-3.5',
                            ),
                            'Marbella, Spain',
                          ),
                      ),
                  ),
                h.div
                  .class(
                    'relative grid grid-cols-2 gap-1.5 md:aspect-[2.2/1] md:grid-cols-[2fr_1fr_1fr] md:grid-rows-2',
                  )
                  .children(
                    coverTiles.map(({ photo, index, position }) => {
                      const corner = corners[position] ?? ''
                      const cover = position === 0
                      return g
                        .trigger(
                          index,
                          undefined,
                          undefined,
                          position === coverTiles.length - 1 ? overflowIds : undefined,
                        )(h.button)
                        .key(photo.id)
                        .attr('aria-label', `Open ${photo.label}`)
                        .class(
                          `group relative block scroll-my-12 cursor-pointer overflow-hidden border-none bg-neutral-200 p-0 ramka-dark:bg-neutral-800 ${cover ? 'col-span-2 aspect-[3/2] md:col-span-1 md:row-span-2 md:aspect-auto' : 'aspect-[4/3] md:aspect-auto'} ${corner} ${triggerFocusClass}`,
                        )
                        .children(
                          h.img
                            .attrs({
                              src: photo.src,
                              alt: photo.alt,
                              width: String(photo.width),
                              height: String(photo.height),
                              loading: 'lazy',
                            })
                            .class(`block size-full object-cover ${corner}`),
                          h.span
                            .attr('aria-hidden', 'true')
                            .class(
                              'pointer-events-none absolute inset-0 bg-black/0 transition-colors group-hover:bg-black/10',
                            ),
                        )
                    }),
                    g
                      .openAt(0)(h.button)
                      .class(
                        'absolute end-3 bottom-3 inline-flex items-center gap-1.5 rounded-[10px] border border-neutral-900/80 bg-white px-3 py-1.5 text-[13px] font-medium text-neutral-900 shadow-sm transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500 ramka-dark:border-white/20 ramka-dark:bg-neutral-900 ramka-dark:text-neutral-50 ramka-dark:hover:bg-neutral-800',
                      )
                      .children(
                        h.svg
                          .attrs({
                            viewBox: '0 0 24 24',
                            fill: 'none',
                            stroke: 'currentColor',
                            'stroke-width': '2',
                            'aria-hidden': 'true',
                          })
                          .class('size-4')
                          .children(
                            [5, 12, 19].flatMap((y) =>
                              [5, 12, 19].map((x) =>
                                h.circle.key(`${x},${y}`).attrs({
                                  cx: String(x),
                                  cy: String(y),
                                  r: '1',
                                }),
                              ),
                            ),
                          ),
                        `Show all ${photos.length} photos`,
                      ),
                  ),
                h.div.class('mt-8 grid gap-8 md:grid-cols-[1fr_300px]').children(
                  h.div.children(
                    h.h4
                      .class('text-lg font-semibold text-neutral-900 ramka-dark:text-neutral-50')
                      .children('Entire villa hosted by Claire'),
                    h.p
                      .class('text-sm text-neutral-600 ramka-dark:text-neutral-400')
                      .children('10 guests · 5 bedrooms · 6 beds · 4.5 baths'),
                    separator('my-6'),
                    h.ul
                      .class(
                        'grid gap-4 text-sm text-neutral-700 sm:grid-cols-2 ramka-dark:text-neutral-300',
                      )
                      .children(
                        amenities.map(([path, label]) =>
                          h.li
                            .key(label)
                            .class('flex items-center gap-3')
                            .children(
                              icon(
                                path,
                                'size-5 shrink-0 text-neutral-500 ramka-dark:text-neutral-400',
                              ),
                              label,
                            ),
                        ),
                      ),
                    separator('my-6'),
                    h.p
                      .class('text-sm leading-relaxed text-neutral-700 ramka-dark:text-neutral-300')
                      .children(
                        'Set on a quiet hillside ten minutes from the old town, Casa Alba opens onto a pool terrace with views across the bay. Inside, a double-height lounge, a kitchen built for long dinners, and five bedrooms spread over two floors.',
                      ),
                  ),
                  h.aside
                    .class(
                      'h-fit rounded-xl border border-neutral-200 p-5 shadow-sm ramka-dark:border-neutral-800',
                    )
                    .children(
                      h.div
                        .class('text-xl font-semibold text-neutral-900 ramka-dark:text-neutral-50')
                        .children(
                          '€1,240 ',
                          h.span
                            .class(
                              'text-sm font-normal text-neutral-500 ramka-dark:text-neutral-400',
                            )
                            .children('night'),
                        ),
                      h.button
                        .attr('type', 'button')
                        .class(
                          'mt-4 inline-flex h-8 w-full items-center justify-center rounded-[10px] bg-blue-700 px-2.5 text-sm font-medium text-blue-50 outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ramka-dark:bg-blue-800',
                        )
                        .children('Reserve'),
                      h.p
                        .class(
                          'mt-2 text-center text-xs text-neutral-500 ramka-dark:text-neutral-400',
                        )
                        .children('You won’t be charged yet'),
                      separator('my-4'),
                      h.div.class('flex items-center gap-3').children(
                        h.img
                          .attrs({
                            src: hostAvatar,
                            alt: '',
                            width: '40',
                            height: '40',
                            loading: 'lazy',
                          })
                          .class('size-10 rounded-full object-cover'),
                        h.div
                          .class('text-sm')
                          .children(
                            h.div
                              .class('font-medium text-neutral-900 ramka-dark:text-neutral-50')
                              .children('Claire Rousseau'),
                            h.div
                              .class('text-neutral-500 ramka-dark:text-neutral-400')
                              .children('Superhost · 6 years hosting'),
                          ),
                      ),
                    ),
                ),
              ),
              photoViewer(h, g, photos),
            ),
        }),
      )
  },
})
