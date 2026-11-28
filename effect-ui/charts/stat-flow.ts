import { Component, Mount } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { CONFIG_ATTRIBUTE, CONFIG_EVENT, STAT_HOST } from './bridge'
import { mountStatNumber, registerStatNumber } from './number-element'
import { ChartStatFlowProps, formatStatValue, statFlowCodec } from './props'

const AnimateNumber = Mount.make('Bklit.AnimateNumber', { args: {} }, (element: unknown) =>
  Effect.acquireRelease(
    Effect.sync(() => {
      if (!(element instanceof HTMLElement)) throw new TypeError('Expected an HTML chart host')
      const node = element
      registerStatNumber()
      const release = mountStatNumber(node)
      const observer = new MutationObserver(() => node.dispatchEvent(new Event(CONFIG_EVENT)))
      observer.observe(node, { attributes: true, attributeFilter: [CONFIG_ATTRIBUTE] })
      return () => {
        observer.disconnect()
        release()
      }
    }),
    (release) => Effect.sync(release),
  ).pipe(Effect.as(Component.noop)),
)

export const ChartStatFlow = Html.component({
  name: 'Bklit.ChartStatFlow',
  props: ChartStatFlowProps,
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) => {
    const props = h.props
    const formatted = formatStatValue(props)
    return h.div
      .attr('data-effect-stat-flow', '')
      .class('bk-stat-flow')
      .children(
        h.span
          .class(props.valueClassName ?? 'bk-stat-value')
          .children(
            h
              .el(STAT_HOST)
              .attr(CONFIG_ATTRIBUTE, Schema.encodeSync(statFlowCodec)(props))
              .attr('role', 'img')
              .attr('aria-label', formatted)
              .onMount(AnimateNumber())
              .children(formatted),
          ),
        h.span.class(props.labelClassName ?? 'bk-stat-label').children(props.label),
      )
  },
})

export { ChartStatFlowProps, ChartStatFlowFormat } from './props'
