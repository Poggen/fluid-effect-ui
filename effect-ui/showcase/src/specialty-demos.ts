import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { FunnelChart } from '@effect-ui-visuals/charts/funnel'
import { HeatmapChart, HeatmapLegend } from '@effect-ui-visuals/charts/heatmap'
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
import { HeatmapLevel } from '@effect-ui-visuals/charts/heatmap'
import { funnelDocsData, radarDocsData, radarDocsMetrics, sankeyDocsData } from './chart-docs-data'
import { heatmapDocsData, heatmapToday } from './stream-chart-data'

const Message = UiSchema.TaggedEnum({
  Updated: {},
  LevelChanged: { level: Schema.NullOr(HeatmapLevel) },
})

export const SpecialtyDemo = Html.component({
  name: 'Showcase.SpecialtyDemo',
  props: Schema.Struct({
    kind: Schema.Literals(['funnel', 'heatmap', 'sankey', 'radar']),
    variant: Schema.optionalKey(Schema.String),
  }),
  model: Schema.Struct({
    updated: Schema.Boolean,
    level: Schema.NullOr(HeatmapLevel),
  }),
  message: Message,
}).make({
  init: () => ({ updated: false, level: null }),
  update: {
    Updated: ($) => $.evolve({ updated: (current) => !current }),
    LevelChanged: ($, { level }) => $.evolve({ level }),
  },
  view: (h, { updated, level }) => {
    const { kind, variant = 'overview' } = h.props
    const id = kind + '-' + variant
    const placeholder = kind === 'heatmap' && variant === 'placeholder'
    const loading = placeholder || (variant === 'loading' && !updated)
    const chart = (() => {
      switch (kind) {
        case 'radar':
          return h.div.class('mx-auto w-full max-w-[400px]').children(
            RadarChart(h, {
              key: id,
              props: {
                id,
                ariaLabel: 'Traffic channel engagement',
                data: updated
                  ? radarDocsData.map((row, index) =>
                      index === 0 ? { ...row, values: { ...row.values, engagement: 80 } } : row,
                    )
                  : radarDocsData,
                metrics: radarDocsMetrics,
                children: [
                  RadarGrid(),
                  RadarAxis(),
                  RadarLabels({ interactive: true }),
                  ...radarDocsData.map((_, index) => RadarArea({ index })),
                ],
              },
            }),
          )
        case 'funnel':
          return h.div.class('flex w-full justify-center').children(
            FunnelChart(h, {
              key: id,
              props: {
                id,
                ariaLabel: 'Sales conversion funnel',
                color: 'var(--chart-1)',
                layers: 3,
                data: updated
                  ? funnelDocsData.map((row, index) =>
                      index === 4 ? { ...row, value: 760, displayValue: '760' } : row,
                    )
                  : funnelDocsData,
              },
            }),
          )
        case 'heatmap':
          return h.div.class('flex w-full min-w-0 flex-col items-stretch gap-3').children(
            HeatmapChart(h, {
              key: id,
              props: {
                id,
                currentDate: heatmapToday,
                ariaLabel: 'Contribution activity',
                data:
                  variant === 'overview' && updated
                    ? heatmapDocsData.map((row, index) =>
                        index === 0
                          ? {
                              ...row,
                              bins: row.bins.map((bin, rowIndex) =>
                                rowIndex === 1 ? { ...bin, count: 7 } : bin,
                              ),
                            }
                          : row,
                      )
                    : heatmapDocsData,
                layout: 'fluid',
                status: loading ? 'loading' : 'ready',
                loadingLabel: placeholder ? 'Loading' : '',
                cells: { inactiveOpacity: 1, inactiveScale: 1 },
                xAxis: true,
                yAxis: {},
                ...(!placeholder ? { tooltip: { instant: true } } : {}),
                highlightedLevel: level,
              },
            }),
            !placeholder &&
              HeatmapLegend(h, {
                highlightedLevel: level,
                onHighlight: (level) => Message.LevelChanged({ level }),
              }),
          )
        case 'sankey':
          return SankeyChart(h, {
            key: id,
            props: {
              id,
              aspectRatio: '16 / 9',
              nodeWidth: 16,
              nodePadding: 24,
              ariaLabel: 'Traffic sources, landing pages and outcomes',
              data: updated
                ? {
                    ...sankeyDocsData,
                    links: sankeyDocsData.links.map((item, index) =>
                      index === 0 ? { ...item, value: item.value + 1200 } : item,
                    ),
                  }
                : sankeyDocsData,
              node: { lineCap: 4, labelOrientation: 'vertical' },
              tooltip: {},
            },
          })
      }
    })()
    return h.div.class('w-full min-w-0 space-y-3 px-3 py-4 sm:px-4').children(
      !placeholder &&
        Button(h, {
          variant: 'secondary',
          buttonSize: 'compact',
          children: [
            variant === 'overview' ? 'Update data' : loading ? 'Load data' : 'Show loading',
          ],
          onPress: Message.Updated(),
        }),
      chart,
    )
  },
})
