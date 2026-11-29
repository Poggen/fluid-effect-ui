/* @license Ramka examples, MIT. Copyright (c) 2026 Artur Bień. */
import type { Component, View } from '@effect/ui'
import type { Html } from '@effect/ui/html'
import type { Lightbox } from '../src/gallery/index.js'
import type { GalleryItem } from './types.js'
import {
  lightboxChromeButton,
  lightboxChromeButtonGroup,
  lightboxChromeButtonSegment,
  lightboxChromeSegmentDivider,
} from './chrome-classes.js'

export function photoViewer<M>(
  h: Html.H<M>,
  g: Component.Headless.Parts<typeof Lightbox>,
  items: readonly GalleryItem[],
  options: {
    readonly label?: string
    readonly overlay?: View.Input<M>
    readonly backdrop?: 'solid' | 'scrim'
  } = {},
) {
  const hasStrip = items.length > 1
  const glyph = (name: 'close' | 'zoomIn' | 'zoomOut') =>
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
          zoomIn: ['M21 21l-4.35-4.35', 'M7 11h6', 'M10 8v6'],
          zoomOut: ['M21 21l-4.35-4.35', 'M7 11h6'],
        }[name].map((d) => h.path.attr('d', d)),
      )
  if (!g.present) return null
  return g.portal(h.div).children(
    g
      .content(h.dialog)
      .attrs(options.label === undefined ? {} : { 'aria-label': options.label })
      .class(
        'lightbox-demo-content fixed inset-0 flex flex-col overscroll-contain bg-transparent outline-none',
      )
      .children(
        g
          .backdrop(h.div)
          .class(
            'lightbox-demo-backdrop fixed inset-0',
            options.backdrop === 'scrim'
              ? 'lightbox-demo-backdrop-light'
              : 'bg-white ramka-dark:bg-black',
          ),
        options.overlay,
        h.div
          .class(
            'lightbox-demo-chrome-top lightbox-demo-chrome-hide absolute end-3 top-[calc(0.75rem+env(safe-area-inset-top,0px))] z-30 flex gap-2',
          )
          .children(
            h.div
              .class(lightboxChromeButtonGroup)
              .children(
                g.zoomOut(h.button).class(lightboxChromeButtonSegment).children(glyph('zoomOut')),
                g
                  .zoomIn(h.button)
                  .class(`${lightboxChromeButtonSegment} ${lightboxChromeSegmentDivider}`)
                  .children(glyph('zoomIn')),
              ),
            g.close(h.button).class(lightboxChromeButton).children(glyph('close')),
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
                                        loading:
                                          Math.abs(itemIndex - g.index) <= 1 ? 'eager' : 'lazy',
                                        draggable: 'false',
                                      })
                                      .class('select-none'),
                                  ),
                              ),
                          ),
                      ),
                  ),
              ),
              hasStrip
                ? h.div
                    .class(
                      'lightbox-demo-strip-dock lightbox-demo-chrome-hide lightbox-demo-zoom-hide hidden md:block',
                    )
                    .children(
                      g
                        .thumbnailStrip(h.div)
                        .class('pointer-events-auto lightbox-demo-thumbnail-strip hidden md:block')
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
                    )
                : null,
            ),
        ),
        h.div
          .class(
            'lightbox-demo-chrome-bottom lightbox-demo-chrome-hide pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col items-center px-3 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]',
            hasStrip && 'md:pb-[calc(6.875rem+env(safe-area-inset-bottom,0px))]',
          )
          .children(
            g
              .caption(h.div)
              .class(
                'block max-w-full truncate text-[13px] font-medium leading-tight text-neutral-900 ramka-dark:text-neutral-50',
              )
              .children(items[g.index]?.caption ?? ''),
            hasStrip
              ? g
                  .counter(h.div)
                  .class(
                    'text-[11px] leading-tight tabular-nums text-neutral-500 ramka-dark:text-neutral-400 md:sr-only',
                  )
                  .children(`${g.index + 1} of ${items.length}`)
              : null,
          ),
      ),
  )
}
