import { Subscription, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import {
  RadialArea,
  RadialAxis,
  RadialBar,
  RadialChart,
  RadialDotBar,
  RadialLine,
  RadialRingBar,
  RadialScrubber,
  type RadialChartProps,
} from '@effect-ui-visuals/charts/radial-chart'
import { Clock, DateTime, Duration, Schema, Stream } from 'effect'
import '@effect-ui-visuals/charts/renderer.css'
import {
  energyDataUntil,
  energySeries,
  storageSeries,
  storageShareData,
  totalCapacity,
  totalUsed,
} from './radial-other-data'
import { usAgeBands, usStateAgeData } from './radial-population-data'
import {
  generatePullRequestDay,
  PULL_REQUEST_SPIKE_INDEX,
  pullRequestNowLabel,
  pullRequestSeries,
  toMergedDay,
} from './radial-pull-request-data'
import { dayOfYear, generateTemperatureYear } from './radial-temperature-data'

const Model = Schema.Struct({ dayKey: Schema.Natural, minute: Schema.Natural })
const Message = UiSchema.TaggedEnum({ TimeObserved: Model.fields })
const ObserveTime = Subscription.make(
  'Showcase.RadialClock',
  Stream.tick(Duration.minutes(1)).pipe(
    Stream.mapEffect(() => Clock.currentTimeMillis),
    Stream.map((millis) => {
      const { year, month, day, hour, minute } = DateTime.toParts(
        DateTime.makeZonedUnsafe(millis, { timeZone: DateTime.zoneMakeLocal() }),
      )
      return Message.TimeObserved({
        dayKey: year * 10_000 + month * 100 + day,
        minute: hour * 60 + minute,
      })
    }),
  ),
)

type Configuration = Omit<RadialChartProps, 'id'>
const binAt = (minute: number, count: number) =>
  Math.max(0, Math.min(count - 1, Math.floor((minute / 1440) * count)))

function usage(minute: number): Configuration {
  const nowIndex = binAt(minute, 24)
  const data = energyDataUntil(nowIndex)
  return {
    ariaLabel: 'Household energy use and forecast',
    nowIndex,
    data,
    series: energySeries,
    layers: [
      RadialAxis(),
      RadialDotBar({
        ghostDataKey: 'forecast',
        layout: 'columns',
        rows: 5,
        dotSize: 0.9,
        ghostColor: 'var(--muted-foreground)',
        ghostDotSize: 0.9,
        ghostOpacity: 0.6,
        maxValue: 3.2,
        patterns: {
          grid: { preset: 'diagonal-up', strokeWidth: 1.5 },
          ghost: { preset: 'diagonal-up', stroke: 'none' },
        },
      }),
      RadialScrubber({ variant: 'dashed' }),
    ],
    center: {
      defaultLabel: 'kWh by ' + pullRequestNowLabel((nowIndex + 1) * 4 - 1),
      comparisonDataKey: 'forecast',
      suffix: ' kWh',
    },
    legend: { suffix: ' kWh' },
  }
}

function storage(): Configuration {
  return {
    ariaLabel: 'Storage used by device',
    orientation: 'angular',
    xDataKey: 'device',
    startAngle: -90,
    endAngle: 90,
    maxValue: 100,
    ringGap: 0.18,
    data: storageShareData,
    series: storageSeries,
    layers: [
      RadialAxis({
        showCircle: false,
        valueTickFormat: 'percent',
        valueTicks: [0, 25, 50, 75, 100],
      }),
      RadialRingBar({ cornerRadius: 3, segmentGap: 3 }),
    ],
    center: {
      value: (100 * totalUsed) / totalCapacity,
      unit: 'percent',
      defaultLabel: 'used across devices',
      hoverLabelSuffix: ' used',
      detailValueKey: 'used',
      detailTotalKey: 'capacity',
      detailSuffix: ' GB',
      detail:
        totalUsed.toLocaleString('en-US') + ' of ' + totalCapacity.toLocaleString('en-US') + ' GB',
    },
    legend: { showValues: false },
  }
}

function temperature(dayKey: number): Configuration {
  const year = Math.floor(dayKey / 10_000)
  const today = dayOfYear(dayKey)
  const data = generateTemperatureYear(year, today)
  const day = data[today]
  return {
    ariaLabel: 'San Francisco daily temperatures',
    angleType: 'time',
    xDataKey: 'date',
    trackNow: true,
    maxValue: 'auto',
    minValue: 'auto',
    niceValues: false,
    valueKeys: ['minmin', 'maxmax'],
    data,
    series: [{ dataKey: 'temp', label: String(year), color: 'var(--chart-1)' }],
    layers: [
      RadialAxis({ showCircle: false, valueTickFormat: 'temperature', valueTicks: 4 }),
      RadialArea({
        dataKey: 'maxmax',
        lowerDataKey: 'minmin',
        fill: 'var(--chart-1)',
        fillOpacity: 0.14,
        curve: 'linear',
      }),
      RadialArea({
        dataKey: 'max',
        lowerDataKey: 'min',
        fill: 'var(--chart-1)',
        fillOpacity: 0.28,
        curve: 'linear',
      }),
      RadialLine({ dataKey: 'temp', strokeWidth: 1.5, showNowMarker: true }),
      RadialScrubber({ variant: 'gradient' }),
    ],
    center: {
      defaultLabel: 'Today',
      dataKey: 'temp',
      comparisonDataKey: 'avg',
      comparisonLabel: 'vs normal',
      unit: 'temperature',
      value: day?.temp ?? day?.avg ?? 0,
      detail: day === undefined ? '' : day.avg.toFixed(1) + '°F normal',
    },
  }
}

function population(): Configuration {
  return {
    ariaLabel: 'Population by state and age group',
    angleType: 'band',
    xDataKey: 'state',
    maxValue: 'stacked',
    layout: { center: 0.36, bandInner: 0.4, bandOuter: 0.8, axisLabel: 0.94 },
    data: usStateAgeData,
    series: usAgeBands,
    layers: [
      RadialBar({ fadedOpacity: 0.3 }),
      RadialAxis({
        showCircle: false,
        labelOrientation: 'radial',
        valueTicks: [10_000_000, 20_000_000, 30_000_000, 40_000_000],
        valueTickFormat: 'compact',
      }),
    ],
    center: {
      dataKey: 'total',
      labelDataKey: 'name',
      defaultLabel: 'U.S. population',
      unit: 'compact',
    },
    legend: { showValues: false },
  }
}

function pullRequests(dayKey: number, minute: number, kind: 'dots' | 'line'): Configuration {
  const nowIndex = binAt(minute, 96)
  const day = generatePullRequestDay({ dayKey, nowIndex })
  const now = pullRequestNowLabel(nowIndex)
  if (kind === 'line') {
    const { data, maxMerged } = toMergedDay(day, nowIndex)
    return {
      ariaLabel: 'Merged pull requests today and yesterday',
      nowIndex,
      data,
      series: [{ dataKey: 'merged', label: 'Merged today', color: 'var(--chart-1)' }],
      layers: [
        RadialAxis(),
        RadialLine({
          dataKey: 'yesterday',
          dash: true,
          stroke: 'var(--muted-foreground)',
          strokeOpacity: 0.7,
          strokeWidth: 1.5,
          maxValue: maxMerged,
        }),
        RadialLine({ dataKey: 'merged', strokeWidth: 2.25, maxValue: maxMerged }),
        RadialScrubber({ variant: 'gradient' }),
      ],
      center: {
        dataKey: 'merged',
        comparisonDataKey: 'yesterday',
        defaultLabel: 'merged by ' + now,
        hoverLabelPrefix: 'merged at ',
      },
      legend: {},
    }
  }
  return {
    ariaLabel: 'Pull requests by time of day',
    nowIndex,
    data: day,
    series: pullRequestSeries,
    layers: [
      RadialAxis(),
      RadialDotBar({
        ghostDataKey: 'yesterday',
        annotations:
          PULL_REQUEST_SPIKE_INDEX > nowIndex
            ? []
            : [{ index: PULL_REQUEST_SPIKE_INDEX, label: '02:14', color: 'var(--chart-3)' }],
      }),
      RadialScrubber(),
    ],
    center: {
      dataKey: 'merged',
      comparisonDataKey: 'yesterdayMerged',
      defaultLabel: 'merged by ' + now,
      hoverLabelPrefix: 'merged at ',
    },
    legend: {},
  }
}

export const RadialDemo = Html.component({
  name: 'Showcase.RadialDemo',
  props: Schema.Struct({ variant: Schema.optionalKey(Schema.String) }),
  model: Model,
  message: Message,
}).make({
  init: () => ({ dayKey: 20261128, minute: 14 * 60 + 15 }),
  subscriptions: ({ props }) =>
    props.variant === 'categories' || props.variant === 'angular-rings' ? [] : [ObserveTime],
  update: { TimeObserved: ($, { dayKey, minute }) => $.set({ dayKey, minute }) },
  view: (h, { dayKey, minute }) => {
    const variant = h.props.variant ?? 'overview'
    const props = (() => {
      switch (variant) {
        case 'today-vs-yesterday':
          return pullRequests(dayKey, minute, 'line')
        case 'time-axis':
          return temperature(dayKey)
        case 'categories':
          return population()
        case 'angular-rings':
          return storage()
        case 'patterned-dots':
          return usage(minute)
        default:
          return pullRequests(dayKey, minute, 'dots')
      }
    })()
    return h.div
      .class('bklit-docs-colors min-w-0')
      .children(RadialChart(h, { key: variant, props: { id: 'radial-' + variant, ...props } }))
  },
})
