/* @license Ramka Models example, adapted to Effect UI. MIT. Copyright (c) 2026 Artur Bień. */
import { Component, Mount } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { Lightbox } from '../src/gallery/index.js'
import { products } from './upstream/models-data.js'
import { lightboxChromeButton } from './chrome-classes.js'

/** Own the existing Three.js renderer, GLTF lease, orbit subscription and observers in the host scope. */
export const ModelScene = Mount.make(
  'Ramka/Examples/ModelScene',
  { args: { id: Schema.String, role: Schema.Literals(['trigger', 'lightbox']) } },
  (element: HTMLElement, { id, role }) =>
    Effect.gen(function* () {
      const product = products.find((item) => item.id === id)
      if (!product) return Component.noop
      if (role === 'trigger') {
        yield* Effect.callback<void>((resume) => {
          const observer = new IntersectionObserver(
            (entries) => {
              if (entries.some((entry) => entry.isIntersecting)) resume(Effect.void)
            },
            { rootMargin: '160px' },
          )
          observer.observe(element)
          return Effect.sync(() => observer.disconnect())
        })
      }
      yield* Effect.acquireRelease(
        Effect.promise(() => import('./upstream/models-scene.js')).pipe(
          Effect.map(({ mountModel }) => mountModel(element, product, role)),
        ),
        (release) => Effect.sync(release),
      )
      return Component.noop
    }),
)

/** Same four Khronos assets and shared orbit engine as the maintained Foldkit example. */
export const ModelExamples = Html.component({
  name: 'RamkaModelExamples',
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    h.section
      .id('ramka-3d-models')
      .attr('aria-label', '3D models')
      .class('max-w-3xl')
      .children(
        h.header
          .class('mb-10')
          .children(
            h.h2.class('text-balance text-4xl font-semibold tracking-tight').children('3D models'),
            h.p
              .class('mt-4 max-w-2xl text-pretty text-[15px] leading-7 text-muted-foreground')
              .children(
                'Each tile has its own lightbox and a Three.js canvas. Rotate a model in the viewer and its orientation carries back to the tile.',
              ),
          ),
        h.div
          .class('py-5')
          .children(
            h.div
              .class('text-xs font-medium uppercase tracking-[0.08em] text-muted-foreground')
              .children('Object studio'),
            h.h2
              .class('mt-1 text-2xl font-semibold tracking-tight')
              .children('Khronos sample assets'),
            h.p
              .class('mt-2 max-w-md text-sm text-muted-foreground')
              .children('Open any model. Orbit stays in sync with the grid tile.'),
          ),
        h.div.class('grid grid-cols-2 gap-5').children(
          products.map((product) =>
            Lightbox(h, {
              key: product.id,
              props: {
                id: `model-${product.id}`,
                label: product.name,
                carouselLabel: product.name,
                items: [
                  {
                    id: product.id,
                    width: 1024,
                    height: 1024,
                    alt: product.name,
                    caption: `${product.name} · ${product.material}`,
                  },
                ],
                options: { preload: 0, pullToClose: false, viewTransition: 'default' },
              },
              view: (g) =>
                g.root(h.div).children(
                  g
                    .trigger(
                      0,
                      undefined,
                      'both',
                    )(h.button)
                    .attr('aria-label', `Open ${product.name}`)
                    .class(
                      'group relative block aspect-square w-full cursor-pointer overflow-hidden rounded-xl border-none bg-transparent p-0 text-center outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2',
                    )
                    .children(
                      h.div
                        .class('absolute inset-0 size-full pointer-events-none')
                        .attrs({ 'data-spinning': String(!g.open) })
                        .onMount(ModelScene({ id: product.id, role: 'trigger' })),
                    ),
                  h.div
                    .class('px-0.5 pt-2.5 text-center')
                    .children(
                      h.div.class('text-sm font-medium leading-snug').children(product.name),
                      h.div.class('text-xs text-muted-foreground').children(product.material),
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
                                'lightbox-demo-backdrop lightbox-demo-backdrop-light ramka-dark:bg-black/90 fixed inset-0',
                              ),
                            h.div
                              .class(
                                'lightbox-demo-chrome-top lightbox-demo-chrome-hide absolute end-3 top-[calc(0.75rem+env(safe-area-inset-top,0px))] z-30 flex gap-2',
                              )
                              .children(
                                g
                                  .close(h.button)
                                  .class(lightboxChromeButton)
                                  .children(
                                    h.svg
                                      .attrs({
                                        viewBox: '0 0 24 24',
                                        fill: 'none',
                                        stroke: 'currentColor',
                                        'stroke-width': '2.25',
                                        'aria-hidden': 'true',
                                      })
                                      .class('h-4 w-4')
                                      .children(h.path.attr('d', 'M18 6 6 18M6 6l12 12')),
                                  ),
                              ),
                            g.stage(h.div).children(
                              g
                                .slides(h.div)
                                .class('lightbox-demo-slides flex-1 gap-5 md:gap-0')
                                .children(
                                  g
                                    .slide(0)(h.div)
                                    .class('lightbox-demo-slide-pad h-full')
                                    .children(
                                      g
                                        .item(0)(h.div)
                                        .children(
                                          h.div
                                            .class(
                                              'flex size-full items-center justify-center [container-type:size]',
                                            )
                                            .children(
                                              g
                                                .media(0)(h.div)
                                                .class(
                                                  'size-[min(100cqw,100cqh)]! overflow-hidden rounded-xl bg-transparent',
                                                )
                                                .children(
                                                  h.div
                                                    .class('relative size-full min-h-0')
                                                    .attrs({
                                                      'data-spinning': String(g.open),
                                                      'data-interactive': String(
                                                        g.phase === 'Open',
                                                      ),
                                                    })
                                                    .onMount(
                                                      ModelScene({
                                                        id: product.id,
                                                        role: 'lightbox',
                                                      }),
                                                    ),
                                                ),
                                            ),
                                        ),
                                    ),
                                ),
                            ),
                            h.div
                              .class(
                                'lightbox-demo-chrome-bottom lightbox-demo-chrome-hide lightbox-demo-chrome-bottom-solo pointer-events-none absolute inset-x-0 bottom-0 z-30 flex flex-col items-center px-3 gap-3 pb-[calc(1rem+env(safe-area-inset-bottom,0px))]',
                              )
                              .children(
                                g
                                  .caption(h.div)
                                  .class(
                                    'block max-w-full truncate text-[13px] font-medium leading-tight text-neutral-900 ramka-dark:text-neutral-50',
                                  )
                                  .children(`${product.name} · ${product.material}`),
                              ),
                          ),
                      )
                    : null,
                ),
            }),
          ),
        ),
      ),
})
