import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { FunnelChart } from '@effect-ui-visuals/charts/funnel'
import { HeatmapChart } from '@effect-ui-visuals/charts/heatmap'
import {
  RadarArea,
  RadarAxis,
  RadarChart,
  RadarGrid,
  RadarLabels,
} from '@effect-ui-visuals/charts/radar'
import { SankeyChart } from '@effect-ui-visuals/charts/sankey'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Schema } from 'effect'
import '@effect-ui-visuals/charts/funnel.css'

const Message = UiSchema.TaggedEnum({ Updated: {} })
const day = 86_400_000
const today = Date.UTC(2026, 10, 27)
export const SpecialtyDemo = Html.component({
  name: 'Showcase.SpecialtyDemo',
  props: Schema.Struct({ kind: Schema.Literals(['funnel', 'heatmap', 'sankey', 'radar']) }),
  model: Schema.Finite,
  message: Message,
}).make({
  init: () => 38,
  update: { Updated: ($) => $.set($.model === 38 ? 52 : 38) },
  view: (h, value) => {
    const chart = (() => {
      switch (h.props.kind) {
        case 'radar':
          return RadarChart(h, {
            key: 'profiles',
            props: {
              id: 'profiles',
              ariaLabel: 'Profile comparison',
              size: 280,
              data: [
                {
                  label: 'Alpha',
                  color: 'var(--chart-1)',
                  values: { accuracy: value, speed: 62, adoption: 77, coverage: 63 },
                },
                {
                  label: 'Beta',
                  color: 'var(--chart-2)',
                  values: { accuracy: 52, speed: 75, adoption: 48, coverage: 82 },
                },
              ],
              metrics: [
                { key: 'accuracy', label: 'Accuracy' },
                { key: 'speed', label: 'Speed' },
                { key: 'adoption', label: 'Adoption' },
                { key: 'coverage', label: 'Coverage' },
              ],
              children: [
                RadarGrid(),
                RadarAxis(),
                RadarLabels({ interactive: true }),
                RadarArea({ index: 0 }),
                RadarArea({ index: 1 }),
              ],
            },
          })
        case 'funnel':
          return FunnelChart(h, {
            key: 'trial-conversion',
            props: {
              id: 'trial-conversion',
              ariaLabel: 'Trial conversions',
              showValues: true,
              showLabels: true,
              showPercentage: true,
              data: [
                { label: 'Visits', value: 120, color: 'var(--chart-1)' },
                { label: 'Trials', value: 80, color: 'var(--chart-2)' },
                { label: 'Activated', value, color: 'var(--chart-3)' },
              ],
            },
          })
        case 'heatmap':
          return HeatmapChart(h, {
            key: 'activity',
            props: {
              id: 'activity',
              width: 600,
              currentDate: today,
              ariaLabel: 'Contribution activity',
              data: Array.from({ length: 17 }, (_, column) => ({
                bin: column,
                bins: Array.from({ length: 7 }, (_, row) => {
                  const count = (column * 3 + row * value) % 31
                  return {
                    bin: row,
                    date: today - (17 - column) * 7 * day + row * day,
                    count,
                    tooltipLabel: count + ' contributions',
                  }
                }),
              })),
              tooltip: {},
              xAxis: true,
              yAxis: { tickFilter: 'odd' },
            },
          })
        case 'sankey':
          return SankeyChart(h, {
            key: 'journeys',
            props: {
              id: 'journeys',
              width: 600,
              height: 280,
              ariaLabel: 'Signup journey',
              data: {
                nodes: [
                  { name: 'Docs', category: 'source' },
                  { name: 'Home', category: 'source' },
                  { name: 'Signup', category: 'landing' },
                  { name: 'Activated', category: 'outcome' },
                ],
                links: [
                  { source: 0, target: 2, value: 35 },
                  { source: 1, target: 2, value: 25 },
                  { source: 2, target: 3, value },
                ],
              },
              node: { showLabels: true, showValueLabels: true },
              valueFormat: { suffix: ' users' },
              tooltip: {},
            },
          })
      }
    })()
    return h.div
      .class('space-y-5')
      .children(
        Button(h, { shape: 'sharp', children: ['Update data'], onPress: Message.Updated() }),
        chart,
      )
  },
})
