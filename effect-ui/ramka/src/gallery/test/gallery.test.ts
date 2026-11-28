import { it } from '@effect/vitest'
import { expect, test } from 'vitest'
import { Effect, Option, Schema } from 'effect'
import { Html, HtmlServer } from '@effect/ui/html'
import { Event, Message } from '../protocol.js'
import { initialModel, reduce } from '../reducer.js'
import { Lightbox } from '../index.js'
const items = [{ id: 'one' }, { id: 'two' }, { id: 'three' }]

test('controlled requests wait for acceptance; stale visibility and completion never win', () => {
  let model = initialModel({ id: 'controlled', items, open: false, value: 0 })
  const request = reduce(model, Message.RequestedOpen({ index: 2 }))
  expect(request.outMessage).toEqual(
    Event.Changed({
      open: true,
      index: 2,
      openChanged: true,
      valueChanged: true,
      source: 'imperative',
    }),
  )
  expect(request.model.open).toBe(false)
  expect(request.model.index).toBe(0)
  model = reduce(
    request.model,
    Message.Configured({ config: { id: 'controlled', items, open: true, value: 2 } }),
  ).model
  expect(model.phase).toBe('Preparing')
  expect(model.index).toBe(2)
  expect(model.transitionSource).toBe('internal')
  expect(
    reduce(model, Message.VisibilityCommitted({ generation: model.generation - 1, open: true }))
      .model,
  ).toBe(model)
  model = reduce(
    model,
    Message.VisibilityCommitted({ generation: model.generation, open: true }),
  ).model
  expect(model.open).toBe(true)
  expect(
    reduce(model, Message.Settled({ generation: model.generation - 1, open: true })).outMessage,
  ).toBeUndefined()
  const settled = reduce(model, Message.Settled({ generation: model.generation, open: true }))
  expect(settled.model.phase).toBe('Open')
  expect(settled.outMessage).toEqual(Event.OpenChangeCompleted({ open: true }))
})

test('loop, item removal, zoom bounds and empty collections preserve usable state', () => {
  let model = initialModel({ id: 'bounds', items, options: { loop: true } })
  model = reduce(model, Message.RequestedPrevious()).model
  expect(model.index).toBe(2)
  model = reduce(model, Message.RequestedOpen({})).model
  model = reduce(
    model,
    Message.VisibilityCommitted({ generation: model.generation, open: true }),
  ).model
  model = reduce(model, Message.AvailabilityChanged({ zoom: true, thumbnails: true })).model
  model = reduce(model, Message.RequestedZoom({ zoom: 200 })).model
  expect(Option.getOrNull(model.zoomIntent)).toEqual({ generation: 1, zoom: 4 })
  model = reduce(model, Message.InformedOfItems({ items: [] })).model
  expect(model.index).toBe(0)
  expect(model.phase).toBe('Closing')
  expect(reduce(model, Message.RequestedOpen({})).outMessage).toBeUndefined()
})

it.effect(
  'native SSR carries initial selection, RTL geometry, labels and inert inactive panels',
  () =>
    Effect.gen(function* () {
      const Fixture = Html.component({
        name: 'GalleryServer',
        model: Schema.Null,
        message: Schema.Never,
      }).make({
        init: () => null,
        update: ($) => $.model,
        view: (h) =>
          Lightbox(h, {
            key: 'ssr',
            props: {
              id: 'ssr',
              items,
              defaultOpen: true,
              defaultValue: 2,
              options: { dir: 'rtl' },
              label: 'Photographs',
              carouselLabel: 'Three photographs',
            },
            view: (g) =>
              g.root(h.div).children(
                items.map((_, index) => g.trigger(index)(h.button).children(String(index))),
                g.portal(h.div).children(
                  g.content(h.dialog).children(
                    g.slides(h.div).children(
                      items.map((_, index) =>
                        g
                          .slide(index)(h.div)
                          .children(g.item(index)(h.div).children(String(index))),
                      ),
                    ),
                  ),
                ),
              ),
          }),
      })
      const output = yield* HtmlServer.renderToHtml(Fixture, {}, { static: true })
      expect(output.html).toContain('data-active-index="2"')
      expect(output.html).toContain('dir="rtl"')
      expect(output.html).toContain('--lightbox-ssr-shift-sign:1')
      expect(output.html).toContain('aria-label="Photographs"')
      expect(output.html).toContain('aria-hidden="true" inert')
      expect(output.html).toContain('data-ssr-active')
    }),
)
