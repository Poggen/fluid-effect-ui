import { Component, Mount } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { mountGauge } from './gauge-engine.js'
import { GaugeProps } from './gauge-props'
import { gaugeServer } from './gauge-server'

export const gaugeConfigurationAttribute = 'data-gauge-configuration'
const codec = Schema.fromJsonString(GaugeProps)

const MountGauge = Mount.make('Bklit.MountGauge', { args: {} }, (element: unknown) =>
  Effect.acquireRelease(
    Effect.sync(() => {
      if (!(element instanceof HTMLElement)) throw new TypeError('Expected an HTML Gauge host')
      const node = element
      const fallback = node.querySelector<HTMLElement>('[data-gauge-fallback]')
      const surface = node.ownerDocument.createElement('div')
      surface.dataset.gaugeSurface = ''
      node.append(surface)
      const read = () =>
        Schema.decodeSync(codec)(node.getAttribute(gaugeConfigurationAttribute) ?? '')
      const initial = read()
      const host = (() => {
        try {
          return mountGauge(surface, initial, `${initial.id}-live`)
        } catch (error) {
          surface.remove()
          throw error
        }
      })()
      const label = (props: GaugeProps) => {
        if (props.ariaLabel !== undefined)
          surface.querySelector('svg[role="img"]')?.setAttribute('aria-label', props.ariaLabel)
      }
      label(initial)
      if (fallback !== null) fallback.hidden = true
      const observer = new MutationObserver(() => {
        const props = read()
        if (props.id !== initial.id)
          throw new TypeError('Gauge id must remain stable for its mounted lifetime')
        host.update(props)
        label(props)
      })
      observer.observe(node, { attributes: true, attributeFilter: [gaugeConfigurationAttribute] })
      return () => {
        observer.disconnect()
        try {
          host.destroy()
        } finally {
          surface.remove()
          if (fallback !== null) fallback.hidden = false
        }
      }
    }),
    (release) => Effect.sync(release),
  ).pipe(Effect.as(Component.noop)),
)

/** Stable component key and id retain the original Bklit renderer and NumberFlow. */
export const Gauge = Html.component({
  name: 'Bklit.Gauge',
  props: GaugeProps,
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) =>
    h.div
      .key(h.props.id)
      .attr('data-effect-gauge', h.props.id)
      .attr(gaugeConfigurationAttribute, Schema.encodeSync(codec)(h.props))
      .onMount(MountGauge())
      .children(h.div.attr('data-gauge-fallback', '').children(gaugeServer(h, h.props))),
})

export {
  GaugeProps,
  GaugeOrientation,
  GaugeLabelAlign,
  GaugeLabelPlacement,
  GaugeStatFormat,
  GaugeEnterTransition,
} from './gauge-props'
