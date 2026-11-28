import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { BarChart, type BarChartProps } from '@effect-ui-visuals/charts/bar-composed'
import { ChartLegend } from '@effect-ui-visuals/charts/legend'
import {
  TimeSeriesChart,
  SegmentTimeSeriesChart,
  TimeSeriesSelection,
  type TimeSeriesDefinition,
  type TimeSeriesProps,
} from '@effect-ui-visuals/charts/time-series'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Schema } from 'effect'
import '@effect-ui-visuals/charts/renderer.css'
import { areaChartDocsData, barChartDocsData, lineChartDocsData } from './chart-docs-data'

export const ChartUtilityKind = Schema.Literals([
  'patternarea',
  'bardepth',
  'barsquares',
  'reference-area',
  'projection',
  'segment',
  'markers',
  'composition',
])
const Message = UiSchema.TaggedEnum({
  Hovered: { index: Schema.NullOr(Schema.Natural) },
  PulseToggled: {},
  Selected: { selection: Schema.NullOr(TimeSeriesSelection) },
})
const chartOne = 'var(--chart-1)'
const chartTwo = 'var(--chart-2)'
const primary = 'var(--chart-line-primary)'
const secondary = 'var(--chart-line-secondary)'
const users: TimeSeriesDefinition = {
  kind: 'line',
  dataKey: 'users',
  label: 'Users',
  color: primary,
}
const pageviews: TimeSeriesDefinition = {
  kind: 'line',
  dataKey: 'pageviews',
  label: 'Pageviews',
  color: secondary,
}
const lineBase = {
  data: lineChartDocsData,
  kind: 'line',
  responsive: true,
  aspectRatio: 2,
  tooltip: {},
  yAxes: [],
  xAxis: { tickMode: 'data' },
  series: [users],
} satisfies Omit<TimeSeriesProps, 'id' | 'ariaLabel'>
const barBase = {
  data: barChartDocsData,
  responsive: true,
  aspectRatio: 2,
  xDataKey: 'month',
} satisfies Omit<BarChartProps, 'id' | 'ariaLabel' | 'layers'>
const grid = { kind: 'grid', props: { horizontal: true } } as const
const barXAxis = { kind: 'barXAxis', props: {} } as const
const tooltip = { kind: 'tooltip', props: {} } as const
const number = new Intl.NumberFormat('en-US')
const date = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' })

function projectionPaths() {
  const last = lineChartDocsData.at(-1)
  const previous = lineChartDocsData.at(-2)
  if (last === undefined || previous === undefined) return []
  const end = last.date + (last.date - previous.date) * 6
  return [301, last.users + (last.users - previous.users) * 6].map((value) => ({
    data: [
      { date: last.date, value: last.users },
      { date: end, value },
    ],
    curveKind: 'bezier' as const,
    strokeStyle: 'gradient' as const,
    gradientStart: 'var(--chart-3)',
    gradientEnd: 'var(--chart-5)',
    stroke: 'var(--chart-3)',
    strokeDasharray: '1,4',
    strokeWidth: 2,
    showEndMarker: true,
  }))
}

function events() {
  return {
    items: (
      [
        [12, '🚀', 'Launch', 'Release shipped'],
        [12, '⚠️', 'Alert', 'Threshold breached'],
        [12, '🔧', 'Fix', 'Hotfix deployed'],
        [6, '🎉', 'Milestone', '100k users'],
        [21, '📈', 'Growth', 'Quarterly peak'],
      ] as const
    ).flatMap(([index, icon, title, description]) => {
      const point = lineChartDocsData[index]
      return point === undefined ? [] : [{ date: point.date, icon, title, description }]
    }),
  }
}

function seriesLegend(
  h: Html.H<typeof Message.Type>,
  id: string,
  index: number | null,
  items: ReadonlyArray<{ readonly label: string; readonly value: number; readonly color: string }>,
) {
  return h.div.class('w-full min-w-0 sm:w-[200px]').children(
    ChartLegend(h, {
      id: id + '-legend',
      title: 'Series',
      items,
      hoveredIndex: index,
      onHoverChange: (index) => Message.Hovered({ index }),
    }),
  )
}

function segmentSummary(
  h: Html.H<typeof Message.Type>,
  selection: typeof TimeSeriesSelection.Type | null,
) {
  const first = lineChartDocsData[selection?.startIndex ?? 0]
  const last = selection === null ? lineChartDocsData.at(-1) : lineChartDocsData[selection.endIndex]
  if (!first || !last) return false
  const change = last.users - first.users
  const sign = change < 0 ? '' : '+'
  const percent = (change / first.users) * 100
  return h.div
    .attr('data-segment-summary', '')
    .class('mb-4 space-y-1')
    .children(
      h.div
        .class('flex items-baseline gap-2')
        .children(
          h.span.class('font-semibold text-2xl tabular-nums').children(number.format(last.users)),
          h.span.class('text-muted-foreground text-sm').children('users'),
        ),
      h.div
        .class('flex items-baseline gap-2 text-sm')
        .children(
          h.span
            .class(change < 0 ? 'text-red-500' : 'text-emerald-500')
            .children(sign + number.format(change) + ' (' + sign + percent.toFixed(1) + '%)'),
          h.span
            .class('text-muted-foreground')
            .children(date.format(first.date) + ' – ' + date.format(last.date)),
        ),
    )
}

export const ChartUtilitiesDemo = Html.component({
  name: 'Showcase.ChartUtilitiesDemo',
  props: Schema.Struct({ kind: ChartUtilityKind }),
  model: Schema.Struct({
    hoveredIndex: Schema.NullOr(Schema.Natural),
    pulse: Schema.Boolean,
    selection: Schema.NullOr(TimeSeriesSelection),
  }),
  message: Message,
}).make({
  init: () => ({ hoveredIndex: null, pulse: true, selection: null }),
  update: {
    Hovered: ($, { index }) => $.evolve({ hoveredIndex: index }),
    PulseToggled: ($) => $.evolve({ pulse: !$.model.pulse }),
    Selected: ($, { selection }) => $.evolve({ selection }),
  },
  view: (h, { hoveredIndex, pulse, selection }) => {
    const id = h.props.kind
    switch (id) {
      case 'patternarea':
        return TimeSeriesChart(h, {
          key: id,
          props: {
            ...lineBase,
            id,
            kind: 'area',
            ariaLabel: 'Revenue patterned area',
            data: areaChartDocsData,
            series: [
              {
                kind: 'area',
                dataKey: 'revenue',
                label: 'Revenue',
                color: chartOne,
                fillOpacity: 0,
                strokeWidth: 2.5,
              },
            ],
            patternAreas: [
              { dataKey: 'revenue', patternPreset: 'diagonal', patternColor: chartOne },
            ],
          },
        })
      case 'bardepth':
        return h.div.class('w-full min-w-0 space-y-3').children(
          Button(h, {
            children: [pulse ? 'Pause pulse' : 'Resume pulse'],
            buttonSize: 'compact',
            variant: 'secondary',
            onPress: Message.PulseToggled(),
          }),
          BarChart(h, {
            key: id,
            props: {
              ...barBase,
              id,
              ariaLabel: 'Revenue by month with depth',
              layers: [
                grid,
                { kind: 'barDepthProvider', props: { groundShadow: 0.26 } },
                { kind: 'barDepthBack', props: { dataKey: 'revenue', color: chartOne } },
                { kind: 'bar', props: { dataKey: 'revenue', label: 'Revenue', fill: chartOne } },
                { kind: 'barDepthFront', props: { dataKey: 'revenue' } },
                {
                  kind: 'barPulse',
                  props: {
                    dataKey: 'revenue',
                    activeIndex: barChartDocsData.length - 1,
                    pulsePaused: !pulse,
                  },
                },
                barXAxis,
                tooltip,
              ],
            },
          }),
        )
      case 'barsquares':
        return h.div
          .class('grid w-full min-w-0 items-start gap-8 sm:grid-cols-[minmax(0,1fr)_200px]')
          .children(
            BarChart(h, {
              key: id,
              props: {
                ...barBase,
                id,
                ariaLabel: 'Revenue and profit squares',
                legendHoveredIndex: hoveredIndex,
                layers: [
                  grid,
                  { kind: 'barColumnTrack', props: { fill: 'var(--muted)', opacity: 0.15 } },
                  {
                    kind: 'barSquares',
                    props: {
                      dataKey: 'revenue',
                      label: 'Revenue',
                      fill: chartOne,
                      useGradient: true,
                      gradientStops: [
                        { offset: 0, color: chartOne },
                        { offset: 100, color: chartTwo },
                      ],
                    },
                  },
                  {
                    kind: 'barSquares',
                    props: {
                      dataKey: 'profit',
                      label: 'Profit',
                      fill: chartTwo,
                      patternPreset: 'diagonal',
                    },
                  },
                  barXAxis,
                  tooltip,
                ],
              },
            }),
            seriesLegend(h, id, hoveredIndex, [
              { label: 'Revenue (gradient)', value: 100, color: chartOne },
              { label: 'Profit (pattern)', value: 100, color: chartTwo },
            ]),
          )
      case 'reference-area':
        return TimeSeriesChart(h, {
          key: id,
          props: {
            ...lineBase,
            id,
            ariaLabel: 'Users with reference band',
            referenceAreas: [{ y1: 1200, y2: 1800, showMarkers: true, strokeStyle: 'dashed' }],
          },
        })
      case 'projection':
        return TimeSeriesChart(h, {
          key: id,
          props: {
            ...lineBase,
            id,
            ariaLabel: 'Users with target and automatic forecast',
            projectionLines: projectionPaths(),
            terminalMarkers: [{ dataKey: 'users', ringGap: 6, stroke: chartOne }],
          },
        })
      case 'segment':
        return h.div.class('w-full min-w-0').children(
          segmentSummary(h, selection),
          SegmentTimeSeriesChart(h, {
            key: id,
            props: {
              ...lineBase,
              id,
              ariaLabel: 'Users by day, drag to compare',
            },
            onEmit: {
              SelectionChanged: ({ selection }) => Message.Selected({ selection }),
            },
          }),
        )
      case 'markers':
        return h.div
          .class('grid w-full min-w-0 items-start gap-8 sm:grid-cols-[minmax(0,1fr)_200px]')
          .children(
            TimeSeriesChart(h, {
              key: id,
              props: {
                ...lineBase,
                id,
                ariaLabel: 'Users and pageviews with event markers',
                series: [
                  {
                    ...users,
                    showMarkers: true,
                    markers: { radius: 5, fill: primary },
                    dashFromIndex: 22,
                    dashArray: '6,4',
                  },
                  pageviews,
                ],
                eventMarkers: events(),
                legendHoveredIndex: hoveredIndex,
              },
            }),
            seriesLegend(h, id, hoveredIndex, [
              { label: 'Users', value: 100, color: primary },
              { label: 'Pageviews', value: 100, color: secondary },
            ]),
          )
      case 'composition':
        return h.div.class('flex w-full min-w-0 flex-col gap-6').children(
          TimeSeriesChart(h, {
            key: 'composition-line',
            props: {
              ...lineBase,
              id: 'composition-line',
              ariaLabel: 'Users and pageviews with threshold',
              series: [{ ...users, strokeWidth: 3 }, pageviews],
              referenceAreas: [
                {
                  y1: 1500,
                  y2: 1500,
                  label: 'Threshold 1,500',
                  stroke: secondary,
                  strokeDasharray: '4 4',
                  fillOpacity: 0,
                  fadeEdges: false,
                },
              ],
              tooltip: { dotSize: 9 },
            },
          }),
          BarChart(h, {
            key: 'composition-bar',
            props: {
              ...barBase,
              id: 'composition-bar',
              ariaLabel: 'Revenue and profit with animated hover',
              barGap: 0,
              hoverIndicator: true,
              layers: [
                grid,
                { kind: 'bar', props: { dataKey: 'revenue', label: 'Revenue', fill: primary } },
                { kind: 'bar', props: { dataKey: 'profit', label: 'Profit', fill: secondary } },
                barXAxis,
                tooltip,
              ],
            },
          }),
        )
    }
  },
})
