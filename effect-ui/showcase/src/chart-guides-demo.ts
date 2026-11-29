/* @license Bklit chart guide demos, MIT. Sources in effect-ui/charts/NOTICE. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import {
  BarChart,
  ComposedChart,
  type BarChartProps,
  type ComposedChartProps,
} from '@effect-ui-visuals/charts/bar-composed'
import { BrushRange, ChartBrush } from '@effect-ui-visuals/charts/brush'
import {
  TimeSeriesChart,
  type TimeSeriesDefinition,
  type TimeSeriesProps,
} from '@effect-ui-visuals/charts/time-series'
import { Tabs } from '@effect-ui-visuals/fluid/tabs'
import { Schema } from 'effect'
import '@effect-ui-visuals/charts/renderer.css'
import {
  barDailyData,
  bollingerData,
  composedData,
  due,
  gapData,
  launch,
  longRangeData,
  progressData,
  rangeData,
  teamsData,
  temperatureData,
  trendAreaData,
  trendBarData,
  trendHorizontalData,
  trendLineData,
} from './chart-guides-data'

export const GuideKind = Schema.Literals(['band', 'weekends', 'deadline', 'trend-line'])
const Fill = Schema.Literals(['solid', 'gradient', 'pattern'])
const Stroke = Schema.Literals(['dashed', 'solid', 'gradient'])
const Message = UiSchema.TaggedEnum({
  SetFill: { fill: Fill },
  SetStroke: { stroke: Stroke },
  Brushed: { range: Schema.NullOr(BrushRange) },
})
const chartOne = 'var(--chart-1)'
const chartTwo = 'var(--chart-2)'
const chartThree = 'var(--chart-3)'
const chartFour = 'var(--chart-4)'
const primary = 'var(--chart-line-primary)'
const line = (dataKey: string, color = primary): TimeSeriesDefinition => ({
  kind: 'line',
  dataKey,
  color,
  strokeWidth: 2,
})
const band = { lowerKey: 'valueLower', upperKey: 'valueUpper' }
const progressSeries = [
  line('scope', chartFour),
  line('started', chartTwo),
  line('completed', chartOne),
]
const lineBase = { kind: 'line', responsive: true, aspectRatio: 2, tooltip: {}, yAxes: [] } as const
type Config = Omit<TimeSeriesProps, 'id' | 'ariaLabel'>

function bandChart(variant: string, fill: typeof Fill.Type): Config {
  switch (variant) {
    case 'range-area':
      return {
        ...lineBase,
        data: temperatureData,
        series: [],
        bands: [
          {
            lowerKey: 'low',
            upperKey: 'high',
            label: 'Temperature',
            fill: chartOne,
            fillOpacity: 0.3,
            strokeWidth: 1.5,
          },
        ],
      }
    case 'range-combo':
      return {
        ...lineBase,
        data: teamsData,
        series: [line('teamA', chartOne), line('teamB', chartThree)],
        bands: [
          {
            lowerKey: 'teamAMin',
            upperKey: 'teamAMax',
            label: 'Team A range',
            fill: chartOne,
            fillOpacity: 0.18,
            strokeWidth: 0,
          },
          {
            lowerKey: 'teamBMin',
            upperKey: 'teamBMax',
            label: 'Team B range',
            fill: chartThree,
            fillOpacity: 0.18,
            strokeWidth: 0,
          },
        ],
      }
    case 'bollinger':
      return {
        ...lineBase,
        data: bollingerData,
        series: [line('price')],
        bands: [
          {
            lowerKey: 'priceLower',
            upperKey: 'priceUpper',
            label: 'Bollinger',
            fill: chartOne,
            fillOpacity: 0.12,
            strokeOpacity: 0.5,
          },
          {
            lowerKey: 'priceSma',
            upperKey: 'priceSma',
            label: 'SMA',
            fill: chartOne,
            fillOpacity: 0,
            lowerStroke: false,
            stroke: chartOne,
            strokeDasharray: '4,4',
            strokeOpacity: 0.8,
          },
        ],
      }
    case 'fill-types':
      return {
        ...lineBase,
        data: rangeData,
        series: [line('value', chartOne)],
        bands: [
          {
            ...band,
            fill: chartOne,
            fillType: fill,
            fillOpacity: fill === 'gradient' ? 0.4 : 0.15,
            pattern: 'diagonal-up',
            patternOpacity: 0.6,
            strokeOpacity: 0.5,
          },
        ],
      }
    case 'negative':
      return {
        ...lineBase,
        data: gapData,
        series: [
          { ...line('projected', chartOne), strokeWidth: 1.5, dashFromIndex: 0, dashArray: '4,4' },
          line('actual', chartOne),
        ],
        bands: [
          {
            lowerKey: 'projected',
            upperKey: 'actual',
            label: 'Gap',
            fill: chartOne,
            fillType: fill,
            fillOpacity: fill === 'gradient' ? 0.45 : 0.25,
            negativeFill: 'var(--chart-negative, var(--color-red-500))',
            patternOpacity: 0.6,
            strokeWidth: 0,
          },
        ],
      }
    case 'fade':
      return {
        ...lineBase,
        data: rangeData,
        series: [line('value', chartThree)],
        bands: [
          {
            ...band,
            fadeEdges: { left: true, right: true },
            fadeSize: 0.2,
            fill: chartThree,
            fillOpacity: 0.2,
            strokeDasharray: '4,4',
            strokeOpacity: 0.7,
          },
        ],
      }
    case 'edges':
      return {
        ...lineBase,
        data: rangeData,
        series: [line('value')],
        bands: [
          {
            ...band,
            fill: primary,
            fillType: 'gradient',
            fillOpacity: 0.3,
            lowerStroke: false,
            upperStroke: { strokeDasharray: '1,3', strokeWidth: 1.5 },
          },
        ],
      }
    default:
      return {
        ...lineBase,
        data: rangeData,
        series: [line('value')],
        bands: [{ ...band, fill: primary, label: 'Range', strokeOpacity: 0.4 }],
      }
  }
}

function trendChart(variant: string, stroke: typeof Stroke.Type): Config {
  if (variant === 'area')
    return {
      ...lineBase,
      kind: 'area',
      data: trendAreaData,
      series: [
        { kind: 'area', dataKey: 'desktop', color: primary, strokeWidth: 2, fillOpacity: 0.3 },
      ],
      trendLines: [{ dataKey: 'desktop', fadeEdges: true, stroke: chartOne }],
    }
  const variants = {
    overview: {
      strokeStyle: stroke,
      fadeEdges: stroke === 'gradient',
      gradientStart: chartThree,
      gradientEnd: chartOne,
    },
    dashed: { strokeStyle: 'dashed' },
    solid: { strokeStyle: 'solid', opacity: 0.8 },
    gradient: {
      strokeStyle: 'gradient',
      gradientStart: chartThree,
      gradientEnd: chartOne,
      strokeWidth: 2.5,
    },
    fade: { strokeStyle: 'solid', fadeEdges: true, fadeEdgesLength: 25 },
  } as const
  const style = Object.entries(variants).find(([name]) => name === variant)?.[1]
  return {
    ...lineBase,
    data: trendLineData,
    series: [line('value')],
    trendLines: [{ dataKey: 'value', stroke: chartOne, ...style }],
  }
}

function guideBar(id: string, guide: typeof GuideKind.Type, horizontal: boolean): BarChartProps {
  const basic = {
    id,
    ariaLabel: 'Chart guide on bars',
    responsive: true,
    aspectRatio: horizontal ? 4 / 3 : 2,
    orientation: horizontal ? 'horizontal' : 'vertical',
    ...(horizontal ? { margin: { left: 80 } } : {}),
  } as const
  if (guide === 'weekends')
    return {
      ...basic,
      data: barDailyData,
      xDataKey: 'date',
      layers: [
        { kind: 'grid', props: { horizontal: true } },
        { kind: 'weekends', props: { utc: true } },
        { kind: 'deadline', props: { date: due, label: 'Due' } },
        { kind: 'bar', props: { dataKey: 'issues', fill: primary, lineCap: 2 } },
        { kind: 'xAxis', props: { numTicks: 7 } },
        { kind: 'tooltip', props: {} },
      ],
    }
  const dataKey = horizontal ? 'users' : 'revenue'
  return {
    ...basic,
    data: horizontal ? trendHorizontalData : trendBarData,
    xDataKey: horizontal ? 'browser' : 'month',
    layers: [
      {
        kind: 'grid',
        props: { horizontal: !horizontal, vertical: horizontal, fadeVertical: horizontal },
      },
      { kind: 'bar', props: { dataKey, fill: primary, lineCap: horizontal ? 4 : 'round' } },
      {
        kind: 'trendLine',
        props: horizontal
          ? { dataKey, stroke: chartOne }
          : { dataKey, gradientStart: chartThree, gradientEnd: chartOne, strokeStyle: 'gradient' },
      },
      { kind: 'xAxis', props: {} },
      { kind: 'tooltip', props: { showCrosshair: false } },
    ],
  }
}

function guideComposed(id: string, weekends: boolean): ComposedChartProps {
  const guides: ComposedChartProps['layers'] = weekends
    ? [
        { kind: 'weekends', props: { utc: true } },
        { kind: 'deadline', props: { date: Date.UTC(2024, 0, 22, 12), label: 'Quarter close' } },
      ]
    : [
        { kind: 'trendLine', props: { dataKey: 'revenue', fadeEdges: true, stroke: chartOne } },
        {
          kind: 'trendLine',
          props: { dataKey: 'units', stroke: chartThree, strokeDasharray: '2,4' },
        },
      ]
  return {
    id,
    ariaLabel: 'Chart guides on bars and a line',
    responsive: true,
    aspectRatio: 2,
    data: composedData,
    xDataKey: 'date',
    maxBarSize: weekends ? 18 : 32,
    barGap: 0,
    layers: [
      { kind: 'grid', props: { horizontal: true } },
      {
        kind: 'seriesBar',
        props: {
          dataKey: 'units',
          radius: 4,
          fill: weekends ? 'color-mix(in oklch, var(--chart-3) 32%, transparent)' : chartThree,
          ...(weekends ? { stroke: chartThree } : {}),
        },
      },
      {
        kind: 'line',
        props: { dataKey: 'revenue', stroke: chartOne, ...(weekends ? { strokeWidth: 2.5 } : {}) },
      },
      ...guides,
      { kind: 'xAxis', props: { numTicks: weekends ? 6 : 8 } },
      { kind: 'tooltip', props: { showCrosshair: weekends } },
    ],
  }
}

export const ChartGuidesDemo = Html.component({
  name: 'Showcase.ChartGuidesDemo',
  props: Schema.Struct({
    id: Schema.String,
    kind: GuideKind,
    variant: Schema.optionalKey(Schema.String),
  }),
  model: Schema.Struct({ fill: Fill, stroke: Stroke, range: Schema.NullOr(BrushRange) }),
  message: Message,
}).make({
  init: ({ props }) => ({
    fill: props.variant === 'negative' ? 'solid' : 'gradient',
    stroke: 'dashed',
    range: null,
  }),
  update: {
    SetFill: ($, { fill }) => $.evolve({ fill }),
    SetStroke: ($, { stroke }) => $.evolve({ stroke }),
    Brushed: ($, { range }) => $.evolve({ range }),
  },
  view: (h, { fill, stroke, range }) => {
    const { id, kind, variant = 'overview' } = h.props
    const time = (config: Config, label: string, key = id) =>
      TimeSeriesChart(h, { key, props: { id: key, ariaLabel: label, ...config } })
    const tabs = (
      label: string,
      options: readonly string[],
      value: string,
      selected: (value: string) => typeof Message.Type,
    ) =>
      Tabs(h, {
        key: label,
        ariaLabel: label,
        size: 'compact',
        shape: 'rounded',
        value,
        items: options.map((value) => ({
          value,
          label: value.charAt(0).toUpperCase() + value.slice(1),
        })),
        onSelected: selected,
      })
    const demo = () => {
      if (kind === 'band')
        return [
          (variant === 'fill-types' || variant === 'negative') &&
            tabs(
              variant === 'negative' ? 'Gap fill type' : 'Band fill type',
              Fill.literals,
              fill,
              (value) => Message.SetFill({ fill: Schema.is(Fill)(value) ? value : fill }),
            ),
          time(bandChart(variant, fill), 'Band chart'),
          variant === 'range-combo' &&
            h.div
              .class('flex justify-center gap-6 text-xs text-muted-foreground')
              .children(
                h.span.class('text-[color:var(--chart-1)]').children('● Team A'),
                h.span.class('text-[color:var(--chart-3)]').children('● Team B'),
              ),
        ]
      if (variant === 'composed')
        return ComposedChart(h, { key: id, props: guideComposed(id, kind === 'weekends') })
      if (variant === 'bar' || variant === 'horizontal-bar')
        return BarChart(h, { key: id, props: guideBar(id, kind, variant === 'horizontal-bar') })
      if (kind === 'trend-line')
        return [
          variant === 'overview' &&
            tabs('Trend line stroke style', Stroke.literals, stroke, (value) =>
              Message.SetStroke({ stroke: Schema.is(Stroke)(value) ? value : stroke }),
            ),
          time(trendChart(variant, stroke), 'Chart with a trend line'),
        ]
      if (variant === 'brush')
        return [
          time(
            {
              ...lineBase,
              data: longRangeData,
              series: [line('value')],
              weekends: [{ utc: true }],
              deadlines: [{ date: launch, label: 'Launch' }],
              yDomainTween: true,
              ...(range === null ? {} : { xDomain: [range.start, range.end] }),
            },
            'Weekend bands and launch deadline',
          ),
          ChartBrush(h, {
            key: 'guide-brush',
            props: {
              id: id + '-brush',
              ariaLabel: 'Visible dates',
              data: longRangeData,
              dataKey: 'value',
              selection: range,
              responsive: true,
              height: 72,
              color: primary,
              line: { horizontalInset: 40 },
            },
            onEmit: { SelectionObserved: ({ range }) => Message.Brushed({ range }) },
          }),
        ]
      if (kind === 'deadline' && variant === 'fill-types')
        return h.div.class('grid w-full gap-4 sm:grid-cols-3').children(
          (['pattern', 'gradient', 'solid'] as const).map((fillType) =>
            h.div
              .key(fillType)
              .class('flex min-w-0 flex-col gap-1')
              .children(
                h.span
                  .class('font-mono text-xs text-muted-foreground')
                  .children('fillType="' + fillType + '"'),
                time(
                  {
                    ...lineBase,
                    aspectRatio: 1.5,
                    data: progressData,
                    xAxis: { numTicks: 3 },
                    series: [line('completed', chartOne)],
                    deadlines: [{ date: due, fillType }],
                  },
                  'Deadline with ' + fillType + ' fill',
                  id + '-' + fillType,
                ),
              ),
          ),
        )
      if (variant === 'area')
        return time(
          {
            ...lineBase,
            kind: 'area',
            data: progressData,
            series: [{ kind: 'area', dataKey: 'completed', color: chartOne, fill: chartOne }],
            weekends: [{ utc: true }],
            deadlines: [{ date: due, fillType: 'gradient' }],
          },
          'Weekend bands and deadline with an area chart',
        )
      return time(
        {
          ...lineBase,
          data: progressData,
          series: progressSeries,
          ...(kind === 'weekends' || variant === 'combined' ? { weekends: [{ utc: true }] } : {}),
          ...(kind === 'deadline' ? { deadlines: [{ date: due, label: 'Due Oct 15' }] } : {}),
        },
        kind === 'weekends' ? 'Project progress with weekends' : 'Project progress with deadline',
      )
    }
    return h.div
      .attr('data-guide-demo', kind)
      .class('bklit-docs-colors mx-auto w-full min-w-0 max-w-[684px] space-y-4 px-5 py-4 sm:px-4')
      .children(demo())
  },
})
