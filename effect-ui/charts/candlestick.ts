import { Component, Mount } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { DateTime, Effect, Schema } from 'effect'
import { CandlestickProps } from './candlestick-props'
import { candlestickScene, mountCandlestick } from './candlestick-engine.js'
import { serverScene } from './server-scene'

const attribute = 'data-candlestick-configuration'
const codec = Schema.fromJsonString(CandlestickProps)
const MountCandlestick = Mount.make('Bklit.MountCandlestick', { args: {} }, (element: unknown) =>
  Effect.acquireRelease(
    Effect.sync(() => {
      if (!(element instanceof HTMLElement)) throw new TypeError('Expected Candlestick HTML host')
      const fallback = element.querySelector<HTMLElement>('[data-candlestick-fallback]')
      const surface = element.ownerDocument.createElement('div')
      surface.dataset.candlestickSurface = ''
      element.append(surface)
      const read = () => Schema.decodeSync(codec)(element.getAttribute(attribute) ?? '')
      const initial = read()
      const host = (() => {
        try {
          return mountCandlestick(surface, initial)
        } catch (error) {
          surface.remove()
          throw error
        }
      })()
      if (fallback) fallback.hidden = true
      const observer = new MutationObserver(() => host.update(read()))
      observer.observe(element, { attributes: true, attributeFilter: [attribute] })
      return () => {
        observer.disconnect()
        try {
          host.destroy()
        } finally {
          surface.remove()
          if (fallback) fallback.hidden = false
        }
      }
    }),
    (release) => Effect.sync(release),
  ).pipe(Effect.as(Component.noop)),
)

export const CandlestickChart = Html.component({
  name: 'Bklit.CandlestickChart',
  props: CandlestickProps,
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) => {
    const props = h.props
    return h.div
      .key(props.id)
      .attr('data-effect-candlestick', props.id)
      .attr(attribute, Schema.encodeSync(codec)(props))
      .onMount(MountCandlestick())
      .children(
        h.div
          .attr('data-candlestick-fallback', '')
          .style({
            width: `${props.width ?? 640}px`,
            height: `${props.height ?? 300}px`,
            maxWidth: '100%',
          })
          .children(serverScene(h, candlestickScene(props), props.id, props.ariaLabel)),
        h.table
          .style({
            position: 'absolute',
            width: '1px',
            height: '1px',
            overflow: 'hidden',
            clipPath: 'inset(50%)',
          })
          .children(
            h.caption.children(props.ariaLabel),
            h.thead.children(
              h.tr.children(
                ['Date', 'Open', 'High', 'Low', 'Close'].map((label) =>
                  h.th.attr('scope', 'col').children(label),
                ),
              ),
            ),
            h.tbody.children(
              props.data.map((point, index) =>
                h.tr.key(String(index)).children(
                  h.th
                    .attr('scope', 'row')
                    .children(DateTime.formatIsoDate(DateTime.makeUnsafe(point.date))),
                  [point.open, point.high, point.low, point.close].map((value) =>
                    h.td.children(String(value)),
                  ),
                ),
              ),
            ),
          ),
      )
  },
})
export { CandlePoint, CandlestickProps } from './candlestick-props'
