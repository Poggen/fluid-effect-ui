import { Component, Mount } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { DateTime, Effect, Schema } from 'effect'
import { ScatterProps } from './scatter-props'
import { scatterScene, mountScatter } from './scatter-engine.js'
import { serverScene } from './server-scene'

const attribute = 'data-scatter-configuration'
const codec = Schema.fromJsonString(ScatterProps)
const MountScatter = Mount.make('Bklit.MountScatter', { args: {} }, (element: unknown) =>
  Effect.acquireRelease(
    Effect.sync(() => {
      if (!(element instanceof HTMLElement)) throw new TypeError('Expected Scatter HTML host')
      const fallback = element.querySelector<HTMLElement>('[data-scatter-fallback]')
      const surface = element.ownerDocument.createElement('div')
      surface.dataset.scatterSurface = ''
      element.append(surface)
      const read = () => Schema.decodeSync(codec)(element.getAttribute(attribute) ?? '')
      const initial = read()
      const host = (() => {
        try {
          return mountScatter(surface, initial)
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

export const ScatterChart = Html.component({
  name: 'Bklit.ScatterChart',
  props: ScatterProps,
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) => {
    const props = h.props
    const snapshot = scatterScene(props)
    return h.div
      .key(props.id)
      .attr('data-effect-scatter', props.id)
      .attr(attribute, Schema.encodeSync(codec)(props))
      .onMount(MountScatter())
      .children(
        h.div
          .attr('data-scatter-fallback', '')
          .style({
            width: `${props.width ?? 640}px`,
            height: `${props.height ?? 300}px`,
            maxWidth: '100%',
          })
          .children(
            h.el('style').children(snapshot.css),
            h.svg
              .attrs({ width: '0', height: '0', 'aria-hidden': 'true' })
              .style({ position: 'absolute' })
              .children(
                h.defs.children(
                  (snapshot.paint?.gradients ?? []).map((gradient) =>
                    h.linearGradient
                      .attrs({
                        id: gradient.id,
                        gradientUnits: 'objectBoundingBox',
                        x1: '0',
                        x2: '0',
                        y1: String(gradient.y1),
                        y2: '0.5',
                      })
                      .children(
                        h.stop.attrs({ offset: '0%', 'stop-color': gradient.from }),
                        h.stop.attrs({ offset: '100%', 'stop-color': gradient.to }),
                      ),
                  ),
                ),
              ),
            serverScene(h, snapshot.scene, `${props.id}-ssr`, props.ariaLabel),
          ),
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
                ['Date', ...props.series.map((series) => series.label ?? series.dataKey)].map(
                  (label) => h.th.attr('scope', 'col').children(label),
                ),
              ),
            ),
            h.tbody.children(
              props.data.map((point, index) =>
                h.tr.key(String(index)).children(
                  h.th
                    .attr('scope', 'row')
                    .children(DateTime.formatIsoDate(DateTime.makeUnsafe(point.date))),
                  props.series
                    .map((series) => point[series.dataKey])
                    .map((value) => h.td.children(String(value))),
                ),
              ),
            ),
          ),
      )
  },
})
export { ScatterPoint, ScatterProps } from './scatter-props'
