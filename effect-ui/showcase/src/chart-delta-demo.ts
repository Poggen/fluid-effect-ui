import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import {
  ProfitLossLegend,
  profitLossColor,
  resolveProfitLossTooltipLabel,
} from '@effect-ui-visuals/charts/legend'
import { Sparkline, type SparklineProps } from '@effect-ui-visuals/charts/sparkline'
import { TimeSeriesChart } from '@effect-ui-visuals/charts/time-series'
import { Schema } from 'effect'
import '@effect-ui-visuals/charts/renderer.css'

const profitLossData = Array.from({ length: 24 }, (_, index) => {
  const pnl = Math.round(
    Math.sin(index / 2.5) * 800 + Math.cos(index / 6) * 400 + (index - 12) * 15,
  )
  return { date: Date.UTC(2024, 0, index + 1), pnl, color: profitLossColor(pnl) }
})

function makeSparkData(seed: number, length: number, base: number, trend: number) {
  return Array.from({ length }, (_, i) => ({
    label: 'Day ' + (i + 1),
    value: Math.round(
      base +
        trend * i +
        Math.sin(i * 0.7 + seed) * base * 0.12 +
        Math.cos(i * 1.9 + seed * 2) * base * 0.06,
    ),
  }))
}

const revenue = makeSparkData(1, 24, 4200, 40)
const visitors = makeSparkData(2, 24, 1800, -12)
const orders = makeSparkData(3, 18, 120, 2)
const syncedOrders = makeSparkData(3, 24, 120, 2)
const format = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })
const Message = UiSchema.TaggedEnum({
  Observed: { id: Schema.String, index: Schema.NullOr(Schema.Natural) },
  SignObserved: { index: Schema.NullOr(Schema.Literals([0, 1])) },
})
type DemoHtml = Html.H<typeof Message.Type>

const kpis = [
  { id: 'revenue', label: 'Revenue', data: revenue, kind: 'area', color: 'var(--chart-1)' },
  {
    id: 'visitors',
    label: 'Visitors',
    data: visitors,
    kind: 'line',
    color: 'var(--chart-2)',
    endDot: true,
  },
  { id: 'orders', label: 'Orders', data: orders, kind: 'bar', color: 'var(--chart-3)' },
] satisfies ReadonlyArray<SparklineProps & { readonly label: string }>

const gridKinds = ['area', 'line', 'bar'] as const
const smallCharts = Array.from(
  { length: 200 },
  (_, index) =>
    ({
      id: 'spark-' + index,
      ariaLabel: 'Sparkline ' + (index + 1),
      kind: gridKinds[index % gridKinds.length] ?? 'line',
      data: makeSparkData(index, 20, 100, (index % 7) - 3),
      color: `var(--chart-${(index % 5) + 1})`,
      height: 24,
    }) satisfies SparklineProps,
)

function kpiCard(h: DemoHtml, specimen: (typeof kpis)[number], index: number | null) {
  const { label, ...configuration } = specimen
  const shown = specimen.data[index ?? specimen.data.length - 1]
  const first = specimen.data[0]?.value ?? 0
  const change = shown === undefined || first === 0 ? 0 : ((shown.value - first) / first) * 100
  return h.div
    .key(specimen.id)
    .class('flex flex-col gap-2 rounded-xl border bg-card p-4')
    .children(
      h.div
        .class('flex items-baseline justify-between gap-2 text-muted-foreground text-xs')
        .children(
          h.span.children(label),
          h.span.class('tabular-nums').children(shown?.label ?? ''),
        ),
      h.div
        .class('flex items-baseline gap-2')
        .children(
          h.span
            .class('font-semibold text-2xl tabular-nums')
            .children(shown === undefined ? '—' : format.format(shown.value)),
          h.span
            .class(
              'text-xs tabular-nums',
              change >= 0
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-rose-600 dark:text-rose-400',
            )
            .children((change >= 0 ? '↑ ' : '↓ ') + Math.abs(change).toFixed(1) + '%'),
        ),
      Sparkline(h, {
        key: specimen.id,
        props: { ...configuration, ariaLabel: label, height: 40 },
        onEmit: { HoverChanged: ({ index }) => Message.Observed({ id: specimen.id, index }) },
      }),
    )
}

function synced(h: DemoHtml, index: number | null) {
  return h.div.class('flex w-full max-w-md flex-col gap-3 py-4').children(
    kpis.map(({ label, id, data, color }) => {
      const series = id === 'orders' ? syncedOrders : data
      return h.div
        .key(id)
        .class('grid grid-cols-[5rem_1fr_4rem] items-center gap-3')
        .children(
          h.span.class('text-muted-foreground text-xs').children(label),
          Sparkline(h, {
            key: id,
            props: {
              id: 'synced-' + id,
              ariaLabel: label,
              data: series,
              color,
              kind: 'line',
              height: 28,
              hoverIndex: index,
            },
            onEmit: { HoverChanged: ({ index }) => Message.Observed({ id: 'synced', index }) },
          }),
          h.span
            .class('text-right text-sm tabular-nums')
            .children(format.format(series[index ?? series.length - 1]?.value ?? 0)),
        )
    }),
  )
}

function crosshairDemo(h: DemoHtml) {
  const crosshairs = ['dashed', 'solid', 'gradient'] as const
  return h.div.class('grid w-full max-w-2xl gap-6 py-4 sm:grid-cols-3').children(
    crosshairs.map((crosshair) =>
      h.div
        .key(crosshair)
        .class('flex flex-col gap-2')
        .children(
          h.span.class('text-muted-foreground text-xs').children(crosshair),
          Sparkline(h, {
            key: crosshair,
            props: {
              id: 'crosshair-' + crosshair,
              kind: 'line',
              data: revenue,
              height: 48,
              crosshair,
            },
          }),
        ),
    ),
  )
}

function hoverFeel(h: DemoHtml) {
  const feels = [
    { label: 'Spring (default)', props: {} },
    { label: 'Snappy', props: { springConfig: { stiffness: 600, damping: 45 } } },
    { label: 'No spring', props: { hoverTransition: false } },
  ] as const
  return h.div.class('grid w-full max-w-2xl gap-6 py-4 sm:grid-cols-3').children(
    feels.map(({ label, props }, index) =>
      h.div
        .key(label)
        .class('flex flex-col gap-2')
        .children(
          h.span.class('text-muted-foreground text-xs').children(label),
          Sparkline(h, {
            key: label,
            props: {
              id: 'spring-' + index,
              ariaLabel: label,
              kind: 'line',
              data: revenue,
              height: 48,
              ...props,
            },
          }),
        ),
    ),
    Sparkline(h, {
      key: 'bars',
      props: {
        id: 'spring-bars',
        kind: 'bar',
        data: orders,
        height: 40,
        color: 'var(--chart-3)',
        hoverTransition: false,
        className: 'sm:col-span-3',
      },
    }),
  )
}

export const ChartDeltaDemo = Html.component({
  name: 'Showcase.ChartDeltaDemo',
  props: Schema.Struct({
    kind: Schema.Literals(['profit-loss-line', 'sparkline']),
    variant: Schema.optionalKey(Schema.String),
  }),
  model: Schema.Struct({
    indices: Schema.Record(Schema.String, Schema.NullOr(Schema.Natural)),
    sign: Schema.NullOr(Schema.Literals([0, 1])),
  }),
  message: Message,
}).make({
  init: () => ({ indices: {}, sign: null }),
  update: {
    Observed: ($, { id, index }) => $.evolve({ indices: { ...$.model.indices, [id]: index } }),
    SignObserved: ($, { index }) => $.evolve({ sign: index }),
  },
  view: (h, { indices, sign }) => {
    if (h.props.kind === 'profit-loss-line') {
      const id = 'profit-loss'
      return h.div
        .class('mx-auto flex w-full min-w-0 max-w-[684px] flex-col gap-2 px-5 py-4 sm:px-4')
        .children(
          TimeSeriesChart(h, {
            key: id,
            props: {
              id,
              ariaLabel: 'Profit and loss by day',
              kind: 'line',
              data: profitLossData,
              responsive: true,
              aspectRatio: 2,
              yAxes: [],
              grid: {
                highlightRowValues: [0],
                highlightRowStroke: 'var(--foreground)',
                highlightRowStrokeDasharray: '4,4',
                highlightRowStrokeOpacity: 0.35,
              },
              series: [
                {
                  kind: 'line',
                  dataKey: 'pnl',
                  color: 'transparent',
                  fadeEdges: false,
                  strokeWidth: 0,
                  showHighlight: false,
                },
              ],
              profitLossLines: [{ dataKey: 'pnl', fadeEdges: true }],
              profitLossLegendIndex: sign,
              tooltip: {
                indicatorColorDataKey: 'color',
                rows: [
                  {
                    label: resolveProfitLossTooltipLabel(''),
                    dataKey: 'pnl',
                    colorDataKey: 'color',
                  },
                ],
              },
            },
          }),
          ProfitLossLegend(h, {
            id: 'profit-loss-legend',
            align: 'center',
            hoveredIndex: sign,
            onHoverChange: (index) =>
              Message.SignObserved({ index: index === 0 || index === 1 ? index : null }),
          }),
        )
    }
    const sparkline = () => {
      switch (h.props.variant) {
        case 'synced':
          return synced(h, indices.synced ?? null)
        case 'crosshair':
          return crosshairDemo(h)
        case 'hover-feel':
          return hoverFeel(h)
        case 'many':
          return h.div
            .class('grid w-full grid-cols-4 gap-x-4 gap-y-2 py-4 sm:grid-cols-8')
            .children(smallCharts.map((props) => Sparkline(h, { key: props.id, props })))
        default:
          return h.div
            .class('grid w-full gap-3 py-4 sm:grid-cols-3')
            .children(kpis.map((specimen) => kpiCard(h, specimen, indices[specimen.id] ?? null)))
      }
    }
    return h.div
      .class(
        'bklit-docs-colors mx-auto flex w-full min-w-0 max-w-[684px] justify-center px-5 sm:px-4',
      )
      .children(sparkline())
  },
})
