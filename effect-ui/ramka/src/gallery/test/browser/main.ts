import { UiSchema } from '@effect/ui'
import { BrowserHost, Html } from '@effect/ui/html'
import { Effect, Layer, Schema } from 'effect'
import { Lightbox, LightboxEvent } from '../../index.js'
import '../../styles.css'
import './fixture.css'

const items = [
  { id: 'one', alt: 'Red landscape', caption: 'Red landscape', width: 800, height: 600 },
  { id: 'two', alt: 'Blue landscape', caption: 'Blue landscape', width: 800, height: 600 },
  { id: 'three', alt: 'Green landscape', caption: 'Green landscape', width: 800, height: 600 },
]
const image = (index: number) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="800" height="600"><rect fill="${['#a32a32', '#265ca0', '#228049'][index]}" width="800" height="600"/><circle fill="white" cx="400" cy="300" r="120"/><text x="400" y="320" text-anchor="middle" font-size="70">${index + 1}</text></svg>`)}`
const controlled = new URLSearchParams(location.search).has('controlled')
const Message = UiSchema.TaggedEnum({ Toggle: {}, Observed: { event: LightboxEvent } })
const Fixture = Html.component({
  name: 'RamkaGalleryFixture',
  model: Schema.Struct({
    mounted: Schema.Boolean,
    events: Schema.Natural,
    open: Schema.Boolean,
    index: Schema.Natural,
  }),
  message: Message,
}).make({
  init: () => ({ mounted: true, events: 0, open: false, index: 0 }),
  update: {
    Toggle: ($) => $.evolve({ mounted: !$.model.mounted }),
    Observed: ($, { event }) =>
      $.evolve({
        events: $.model.events + 1,
        ...(event._tag === 'Changed' || event._tag === 'OpenChanged' ? { open: event.open } : {}),
        ...(event._tag === 'Changed' || event._tag === 'ValueChanged'
          ? { index: event.index }
          : {}),
      }),
  },
  view: (h, model) =>
    h.main.children(
      h.h1.children('Native Ramka Lightbox'),
      h.button.on('click', Message.Toggle()).children('Toggle gallery route'),
      h.output.id('events').children(String(model.events)),
      h.div.id('routed-container'),
      model.mounted
        ? Lightbox(h, {
            key: 'gallery',
            props: {
              id: 'gallery',
              items,
              ...(controlled ? { open: model.open, value: model.index } : {}),
              options: { viewTransition: true, preload: 1, loop: true },
              label: 'Photo gallery',
              carouselLabel: 'Landscape photographs',
            },
            onEmit: (event) => Message.Observed({ event }),
            view: (g) =>
              g.root(h.div).children(
                h.div.class('triggers').children(
                  items.map((item, index) =>
                    g
                      .trigger(index)(h.button)
                      .children(h.img.attrs({ src: image(index), alt: item.alt })),
                  ),
                ),
                g.present
                  ? g.portal(h.div).children(
                      g.backdrop(h.div),
                      g.content(h.dialog).children(
                        h.div
                          .class('toolbar')
                          .children(
                            g.close(h.button).children('Close'),
                            g.previous(h.button).children('Previous'),
                            g.next(h.button).children('Next'),
                            g.zoomIn(h.button).children('Zoom in'),
                            g.zoomOut(h.button).children('Zoom out'),
                            g.counter(h.div).children(`${g.index + 1} / ${items.length}`),
                          ),
                        g.stage(h.div).children(
                          g.slides(h.div).children(
                            items.map((item, index) =>
                              g
                                .slide(index)(h.div)
                                .key(item.id)
                                .children(
                                  g.itemVisible(index)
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
                                                    .children(
                                                      h.img.attrs({
                                                        src: image(index),
                                                        alt: item.alt,
                                                      }),
                                                    ),
                                                ),
                                            ),
                                        )
                                    : null,
                                ),
                            ),
                          ),
                        ),
                        g.caption(h.div).children(items[g.index]?.caption ?? ''),
                        g.thumbnailStrip(h.div).children(
                          g
                            .thumbnailStripTrack()(h.div)
                            .children(
                              items.map((item, index) =>
                                g
                                  .thumbnail(
                                    index,
                                    item.alt,
                                  )(h.button)
                                  .children(h.img.attrs({ src: image(index), alt: '' })),
                              ),
                            ),
                        ),
                      ),
                    )
                  : null,
              ),
          })
        : h.p.children('Gallery route unmounted'),
    ),
})
const root = document.getElementById('root')
if (!root) throw new Error('Missing fixture root')
Layer.launch(BrowserHost.mount(Fixture, {}, root)).pipe(Effect.runFork)
