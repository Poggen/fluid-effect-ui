/* @license Ramka Photos example, adapted to Effect UI. MIT. Copyright (c) 2026 Artur Bień. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Lightbox, LightboxOptions, environmentLayer } from '../src/gallery/index.js'
import { photoMedia } from './photo-media.js'
import {
  lightboxChromeButton,
  lightboxChromeButtonGroup,
  lightboxChromeButtonSegment,
  lightboxChromeSegmentDivider,
} from './chrome-classes.js'

const Message = UiSchema.TaggedEnum({
  DensityChanged: { rtl: Schema.Boolean, columns: Schema.Number },
})
const densityButtonClass =
  'inline-flex h-7 w-7 items-center justify-center rounded-full text-neutral-600 transition hover:bg-black/5 disabled:pointer-events-none disabled:opacity-30 ramka-dark:text-neutral-300 ramka-dark:hover:bg-white/10'
const options = (rtl: boolean) =>
  ({
    loop: true,
    keepMounted: !rtl,
    dir: rtl ? 'rtl' : 'ltr',
    maxZoom: 6,
    preload: 2,
    viewTransition: 'default',
    scrollTriggerIntoView: [
      { type: 'onChange', behavior: 'instant' },
      { type: 'onOpenComplete', behavior: 'instant' },
    ],
  }) satisfies typeof LightboxOptions.Type

/** Match upstream Photos image-decode policy without changing other galleries. */
export const photoEnvironmentLayer = environmentLayer((id) =>
  id === 'upstream-photos-app' || id === 'upstream-photos-app-rtl'
    ? { awaitImageDecode: false }
    : {},
)

/** Both upstream 48-photo libraries, including independent 2–10-column density controls. */
export const PhotoExamples = Html.component({
  name: 'RamkaPhotoExamples',
  props: Schema.Struct({
    headingClassName: Schema.optionalKey(Schema.String),
    frameClassName: Schema.optionalKey(Schema.String),
    only: Schema.optionalKey(Schema.Literals(['photos-app', 'photos-app-rtl'])),
  }),
  model: Schema.Struct({ columns: Schema.Number, rtlColumns: Schema.Number }),
  message: Message,
}).make({
  init: () => ({ columns: 5, rtlColumns: 5 }),
  update: ($, { rtl, columns }) =>
    $.evolve(
      rtl
        ? { rtlColumns: Math.max(2, Math.min(10, columns)) }
        : { columns: Math.max(2, Math.min(10, columns)) },
    ),
  view: (h, model) => {
    const icon = (
      name: 'close' | 'previous' | 'next' | 'zoomIn' | 'zoomOut' | 'plus' | 'minus',
    ) => {
      const glyphs = {
        close: ['M18 6 6 18', 'm6 6 12 12'],
        previous: ['m15 18-6-6 6-6'],
        next: ['m9 18 6-6-6-6'],
        zoomOut: ['M21 21l-4.35-4.35', 'M7 11h6'],
        zoomIn: ['M21 21l-4.35-4.35', 'M7 11h6', 'M10 8v6'],
        plus: ['M5 12h14M12 5v14'],
        minus: ['M5 12h14'],
      }
      return h.svg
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
          glyphs[name].map((d) => h.path.attr('d', d)),
        )
    }
    return h.div.class('space-y-10').children(
      (h.props.only ? [h.props.only] : ['photos-app', 'photos-app-rtl']).map((example) => {
        const rtl = example === 'photos-app-rtl'
        const columns = rtl ? model.rtlColumns : model.columns
        return h.section
          .id(`ramka-${example}`)
          .attr('aria-label', rtl ? 'Photos app (RTL)' : 'Photos app')
          .children(
            h.h2
              .class(h.props.headingClassName ?? 'mb-3 px-4 text-xl font-medium')
              .children(rtl ? 'Photos app (RTL)' : 'Photos app'),
            h.div
              .attrs({ dir: rtl ? 'rtl' : 'ltr' })
              .class(
                'max-h-[calc(100svh-12rem)] overflow-y-auto overscroll-y-contain select-none bg-white ramka-dark:bg-black ' +
                  (h.props.frameClassName ?? ''),
              )
              .children(
                h.div
                  .class(
                    'pointer-events-auto sticky top-0 z-30 flex shrink-0 items-center gap-3 border-b border-black/[0.06] bg-white px-4 py-2.5 ramka-dark:border-white/[0.08] ramka-dark:bg-black',
                  )
                  .children(
                    h.div
                      .class('flex flex-col')
                      .children(
                        h.span
                          .class(
                            'text-[19px] font-bold leading-6 tracking-tight text-neutral-900 ramka-dark:text-neutral-50',
                          )
                          .children('Library'),
                        h.span
                          .class(
                            'text-[11px] font-medium leading-4 text-neutral-500 ramka-dark:text-neutral-400',
                          )
                          .children('48 Photos · July 2024'),
                      ),
                    h.div.class('flex flex-1 items-center justify-end').children(
                      h.div
                        .class(
                          'flex items-center gap-0.5 rounded-full bg-black/[0.05] p-0.5 ramka-dark:bg-white/[0.09]',
                        )
                        .children(
                          h.button
                            .attrs({ type: 'button', 'aria-label': 'Smaller photos' })
                            .disabled(columns >= 10)
                            .class(densityButtonClass)
                            .on('click', Message.DensityChanged({ rtl, columns: columns + 1 }))
                            .children(icon('minus')),
                          h.button
                            .attrs({ type: 'button', 'aria-label': 'Larger photos' })
                            .disabled(columns <= 2)
                            .class(densityButtonClass)
                            .on('click', Message.DensityChanged({ rtl, columns: columns - 1 }))
                            .children(icon('plus')),
                        ),
                    ),
                  ),
                Lightbox(h, {
                  key: example,
                  props: {
                    id: `upstream-${example}`,
                    items: photoMedia,
                    options: options(rtl),
                    label: 'Library photos',
                    carouselLabel: 'Full-size photos',
                    thumbnailsLabel: 'Photo thumbnails',
                    previousLabel: 'Previous photo',
                    nextLabel: 'Next photo',
                  },
                  view: (g) => {
                    const strip = () =>
                      g
                        .thumbnailStrip(h.div)
                        .class('pointer-events-auto lightbox-demo-thumbnail-strip hidden md:block')
                        .children(
                          g
                            .thumbnailStripTrack()(h.div)
                            .children(
                              photoMedia.map((item, index) =>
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
                          h.span
                            .class('lightbox-demo-thumbnail-strip-indicator')
                            .attr('aria-hidden', 'true'),
                        )
                    return g.root(h.div).children(
                      h.div
                        .class('grid gap-0.5')
                        .attr('style', `grid-template-columns:repeat(${columns}, minmax(0, 1fr));`)
                        .children(
                          photoMedia.map((item, index) =>
                            g
                              .trigger(index)(h.button)
                              .key(item.id)
                              .class(
                                'relative block aspect-square cursor-pointer overflow-hidden rounded-none border-0 bg-transparent p-0 md:scroll-mt-16 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500',
                              )
                              .children(
                                h.img
                                  .attrs({
                                    src: item.thumb,
                                    srcset: item.thumbSrcset,
                                    sizes: `${Math.round(100 / columns)}vw`,
                                    decoding: 'async',
                                    alt: item.alt,
                                    loading: 'lazy',
                                    width: String(item.width),
                                    height: String(item.height),
                                  })
                                  .class('block size-full object-cover'),
                                [0, 15, 24].includes(index)
                                  ? h.svg
                                      .attrs({
                                        'aria-hidden': 'true',
                                        viewBox: '0 0 24 24',
                                        fill: 'white',
                                      })
                                      .class(
                                        'pointer-events-none absolute bottom-1.5 start-1.5 h-4 w-4 drop-shadow',
                                      )
                                      .children(
                                        h.path.attr(
                                          'd',
                                          'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78',
                                        ),
                                      )
                                  : null,
                              ),
                          ),
                        ),
                      g.present || !rtl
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
                                    'lightbox-demo-chrome-top lightbox-demo-chrome-hide absolute end-3 top-3 z-30 flex gap-2',
                                  )
                                  .children(
                                    h.div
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
                                      photoMedia.map((item, index) =>
                                        g
                                          .slide(index)(h.div)
                                          .key(item.id)
                                          .class('lightbox-demo-slide-pad h-full')
                                          .children(
                                            g.present && g.itemVisible(index, 3)
                                              ? g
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
                                      !rtl
                                        ? h.div
                                            .class(
                                              'lightbox-demo-strip-dock lightbox-demo-chrome-hide lightbox-demo-zoom-hide hidden md:block',
                                            )
                                            .children(strip())
                                        : null,
                                    ),
                                ),
                                h.div
                                  .class(
                                    `lightbox-demo-chrome-bottom lightbox-demo-chrome-hide pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col items-center gap-3 px-3 ${rtl ? 'pb-4' : 'pb-4 md:pb-[calc(6.875rem+env(safe-area-inset-bottom,0px))]'}`,
                                  )
                                  .children(
                                    g
                                      .caption(h.div)
                                      .class(
                                        'text-[13px] font-medium text-neutral-900 ramka-dark:text-neutral-50',
                                      )
                                      .children(photoMedia[g.index]?.caption ?? ''),
                                    g
                                      .counter(h.div)
                                      .class('text-[11px] tabular-nums text-neutral-500')
                                      .children(`${g.index + 1} of ${photoMedia.length}`),
                                    rtl ? strip() : null,
                                  ),
                              ),
                          )
                        : null,
                    )
                  },
                }),
              ),
          )
      }),
    )
  },
})
