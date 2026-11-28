import { Html } from '@effect/ui/html'
import { UiSchema } from '@effect/ui'
import { Schema } from 'effect'
import { ChartLegend, Legend, ProfitLossLegend } from './legend'
import { TooltipBox } from './tooltip-box'
import { SeriesPointMarker } from './series-point-marker'
import { BarLoadingSkeleton } from './bar-skeleton'
const Message = UiSchema.TaggedEnum({
  Hover: { index: Schema.NullOr(Schema.Int) },
  Update: {},
  Epoch: {},
  Move: {},
  Toggle: {},
  Focus: {},
  Center: {},
  Zero: {},
  HideTooltip: {},
  Measured: { width: Schema.Finite },
})
export const LegendBrowserApp = Html.component({
  name: 'ChartAtomsBrowser',
  model: Schema.Struct({
    index: Schema.NullOr(Schema.Int),
    updated: Schema.Boolean,
    epoch: Schema.Number,
    moved: Schema.Boolean,
    visible: Schema.Boolean,
    focus: Schema.Number,
    center: Schema.Boolean,
    zero: Schema.Boolean,
    tooltip: Schema.Boolean,
    width: Schema.Finite,
  }),
  message: Message,
}).make({
  init: () => ({
    index: null,
    updated: false,
    epoch: 0,
    moved: false,
    visible: true,
    focus: 0,
    center: false,
    zero: false,
    tooltip: true,
    width: 0,
  }),
  update: {
    Hover: ($, { index }) => $.evolve({ index }),
    Epoch: ($) => $.evolve({ epoch: (x) => x + 1 }),
    Update: ($) => $.evolve({ updated: (x) => !x }),
    Move: ($) => $.evolve({ moved: (x) => !x }),
    Toggle: ($) => $.evolve({ visible: (x) => !x }),
    Focus: ($) => $.evolve({ focus: (x) => x + 1 }),
    Center: ($) => $.evolve({ center: (x) => !x }),
    Zero: ($) => $.evolve({ zero: (x) => !x }),
    HideTooltip: ($) => $.evolve({ tooltip: (x) => !x }),
    Measured: ($, { width }) => $.evolve({ width }),
  },
  view: (h, m) => {
    const items = [
      {
        label: 'Revenue',
        value: 1200,
        maxValue: 2000,
        color: '#22c55e',
        detail: 'retained metadata',
      },
      { label: 'Costs', value: 800, maxValue: 2000, color: '#ef4444', detail: 'cost metadata' },
    ]
    const owner = {
      items,
      hoveredIndex: m.index,
      onHoverChange: (index: number | null) => Message.Hover({ index }),
    }
    return h.main.children(
      h.h1.children('Native chart primitives'),
      h.div
        .class('controls')
        .children(
          h.button.on('click', Message.Update()).children('Update marker'),
          h.button.on('click', Message.Epoch()).children('Advance epoch'),
          h.button.on('click', Message.Move()).children('Move tooltip'),
          h.button.on('click', Message.Toggle()).children('Toggle primitives'),
          h.button.on('click', Message.Focus()).children('Focus costs'),
          h.button.on('click', Message.Center()).children('Center baseline'),
          h.button.on('click', Message.Zero()).children('Zero width'),
          h.button.on('click', Message.HideTooltip()).children('Toggle tooltip'),
        ),
      h.output.attr('id', 'hover').children(String(m.index)),
      h.output.attr('id', 'measurement').children(String(m.width)),
      h.div.attrs({
        id: 'portal-a',
        class: 'portal',
        style: 'width:420px;height:120px;position:relative;background:#eef2ff',
      }),
      h.div.attrs({
        id: 'portal-b',
        class: 'portal',
        style: 'width:420px;height:120px;position:relative;background:#f0fdf4',
      }),
      m.visible &&
        h.section.attr('id', 'primitives').children(
          ChartLegend(h, {
            ...owner,
            id: 'basic',
            title: 'Overview',
            onLayoutMeasured: ({ width }) => Message.Measured({ width }),
            ...(m.focus === 0 ? {} : { requestedFocus: { index: 1, epoch: m.focus } }),
          }),
          ChartLegend(h, {
            ...owner,
            id: 'progress',
            title: 'Progress',
            showProgress: true,
            showPercentage: true,
          }),
          ChartLegend(h, {
            ...owner,
            id: 'custom',
            renderItem: (context) => h.span.children(context.item.detail),
          }),
          Legend(h, {
            ...owner,
            id: 'composable',
            title: 'Composable',
            children: {
              children: (context, parts) => [
                parts.marker(),
                parts.label(),
                parts.value({ showPercentage: true }),
                parts.progress(),
                h.button.attr('aria-label', `Inspect ${context.item.label}`).children('Inspect'),
              ],
            },
          }),
          ProfitLossLegend(h, {
            id: 'profit-loss',
            hoveredIndex: m.index,
            onHoverChange: (index: number | null) => Message.Hover({ index }),
            align: 'end',
          }),
          TooltipBox(h, {
            id: 'tooltip',
            containerId: m.moved ? 'portal-b' : 'portal-a',
            x: m.moved ? 400 : 20,
            y: 60,
            containerWidth: 420,
            containerHeight: 120,
            visible: m.tooltip,
            children: [h.strong.children('Revenue'), h.div.children('$1,200')],
          }),
          h.svg
            .attrs({ id: 'marks', width: '400', height: '160', viewBox: '0 0 400 160' })
            .children(
              SeriesPointMarker(h, {
                dataKey: 'revenue',
                index: 0,
                cx: m.updated ? 80 : 24,
                cy: 24,
                revealDelay: 0,
                revealEpoch: m.epoch === 0 ? 0 : m.epoch === 1 ? -0 : Number.NaN,
                enterDuration: 0.4,
                fill: '#22c55e',
                outlineWidth: 2,
              }),
              BarLoadingSkeleton(h, {
                key: 'bars',
                props: {
                  id: 'bars',
                  innerWidth: m.zero ? 0 : 400,
                  innerHeight: 110,
                  baseline: m.center ? 'center' : 'bottom',
                },
              }),
            ),
        ),
    )
  },
})
