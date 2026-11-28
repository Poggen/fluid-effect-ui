import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { BarLoadingSkeleton } from '@effect-ui-visuals/charts/bar-skeleton'
import { ChartLegend } from '@effect-ui-visuals/charts/legend'
import { SeriesPointMarker } from '@effect-ui-visuals/charts/series-point-marker'
import { TooltipBox } from '@effect-ui-visuals/charts/tooltip-box'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Schema } from 'effect'
import '@effect-ui-visuals/charts/renderer.css'

const Message = UiSchema.TaggedEnum({
  Hovered: { index: Schema.NullOr(Schema.Int) },
  Updated: {},
})
export const ChartAtomDemos = Html.component({
  name: 'Showcase.ChartAtomDemos',
  props: Schema.Struct({
    kind: Schema.Literals(['legend', 'tooltip-box', 'series-point-marker', 'bar-skeleton']),
  }),
  model: Schema.Struct({ hovered: Schema.NullOr(Schema.Int), flipped: Schema.Boolean }),
  message: Message,
}).make({
  init: () => ({ hovered: null, flipped: false }),
  update: {
    Hovered: ($, { index }) => $.evolve({ hovered: index }),
    Updated: ($) => $.evolve({ flipped: !$.model.flipped }),
  },
  view: (h, { hovered, flipped }) => {
    switch (h.props.kind) {
      case 'legend':
        return ChartLegend(h, {
          id: 'budget-legend',
          title: 'Budget',
          items: [
            { label: 'Operations', color: 'var(--chart-1)', value: 85 },
            { label: 'Engineering', color: 'var(--chart-2)', value: 63 },
            { label: 'Research', color: 'var(--chart-3)', value: 33 },
          ],
          hoveredIndex: hovered,
          onHoverChange: (index) => Message.Hovered({ index }),
          showProgress: true,
          showPercentage: true,
        })
      case 'tooltip-box':
        return h.div.class('space-y-4').children(
          Button(h, { children: ['Move tooltip'], onPress: Message.Updated() }),
          h.div
            .id('tooltip-preview-host')
            .class('relative h-32 w-full max-w-[320px] border border-border'),
          TooltipBox(h, {
            id: 'example-tooltip',
            containerId: 'tooltip-preview-host',
            x: flipped ? 260 : 60,
            y: 44,
            containerWidth: 320,
            containerHeight: 128,
            visible: true,
            children: [h.span.children('Revenue'), h.strong.children('42')],
          }),
        )
      case 'series-point-marker':
        return h.div.class('space-y-4').children(
          Button(h, { children: ['Move point'], onPress: Message.Updated() }),
          h.svg
            .attrs({ viewBox: '0 0 280 100', role: 'img', 'aria-label': 'Series markers' })
            .children(
              SeriesPointMarker(h, {
                dataKey: 'revenue',
                index: 0,
                cx: 65,
                cy: 52,
                radius: 8,
                fill: 'var(--chart-1)',
                revealDelay: 0,
                revealEpoch: 0,
                enterDuration: 300,
              }),
              SeriesPointMarker(h, {
                dataKey: 'revenue',
                index: 1,
                cx: 140,
                cy: flipped ? 60 : 35,
                radius: 9,
                fill: 'var(--chart-2)',
                ringGap: 3,
                revealDelay: 0.1,
                revealEpoch: 0,
                enterDuration: 300,
              }),
            ),
        )
      case 'bar-skeleton':
        return h.svg
          .attrs({ viewBox: '0 0 360 160', role: 'img', 'aria-label': 'Loading bars' })
          .children(
            BarLoadingSkeleton(h, {
              key: 'loading-bars',
              props: {
                id: 'loading-bars',
                innerWidth: 360,
                innerHeight: 160,
                barCount: 10,
                backgroundOpacity: 0.15,
              },
            }),
          )
    }
  },
})
