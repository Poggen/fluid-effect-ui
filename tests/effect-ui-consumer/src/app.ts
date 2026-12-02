import { Command, Route, Router, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Schema } from 'effect'
import { ChartStatFlow } from './vendor/effect-ui/charts/stat-flow'
import { ChartBrush } from './vendor/effect-ui/charts/brush'
import { TimeSeriesChart } from './vendor/effect-ui/charts/time-series'
import { Button, LinkButton } from './vendor/effect-ui/fluid/button'
import { Input } from './vendor/effect-ui/fluid/input'
import { ScrollArea } from './vendor/effect-ui/fluid/scroll-area'
import { Switch } from './vendor/effect-ui/fluid/switch'
import { Maximize } from './vendor/effect-ui/ramka/src'
import { ReportFilters } from './report-filters'
import { DateEditor } from './date-editor'
import { SwitchForm } from './switch-form'
import { InlineFilters } from './inline-filters'
import { IconToolbar } from './icon-toolbar'
import { ReportPeriod } from './report-period'
import { ChartActionCard } from './chart-action-card'
import { ControlledTabs } from './tabs'

export const Routes = Route.union({
  Overview: Route.make('/consumer', {
    search: {
      expanded: Schema.optionalKey(Schema.Literal('traffic')),
      motion: Schema.optionalKey(Schema.Literal('live')),
    },
  }),
})
const Model = Schema.Struct({
  value: Schema.Finite,
  area: Schema.Boolean,
  shown: Schema.Boolean,
  periodStart: Schema.String,
  route: Routes,
})
const Message = UiSchema.TaggedEnum({
  Updated: {},
  DisplayChanged: { checked: Schema.Boolean },
  ChartToggled: {},
  PeriodChanged: { value: Schema.String },
  Navigated: { route: Routes },
  ExpandRequested: { open: Schema.Boolean },
})

const values = [8, 12, 11, 19, 16, 23, 31, 29]
const startDate = Date.UTC(2026, 10, 1)
const day = 86_400_000

export const App = Html.component({
  name: 'EffectUiConsumer',
  props: Schema.Struct({ route: Routes }),
  model: Model,
  message: Message,
}).make({
  init: ($) => ({
    value: 42,
    area: false,
    shown: true,
    periodStart: '2026-11-01',
    route: $.props.route,
  }),
  update: {
    Updated: ($) => $.evolve({ value: (value) => value + 15 }),
    DisplayChanged: ($, { checked }) => $.evolve({ area: checked }),
    ChartToggled: ($) => $.evolve({ shown: (shown) => !shown }),
    PeriodChanged: ($, { value }) => $.evolve({ periodStart: value }),
    Navigated: ($, { route }) => $.evolve({ route }),
    ExpandRequested: ($, { open }) =>
      $.run(
        Router.patchSearch(
          Routes,
          $.model.route,
          { expanded: open ? 'traffic' : undefined },
          { history: open ? 'push' : 'replace' },
        ).pipe(Command.asNoop),
      ),
  },
  subscriptions: ({ model: { route } }) => [
    Router.subscription(Routes, route, (next) => Message.Navigated({ route: next })),
  ],
  view: (h, { value, area, shown, periodStart, route }) =>
    h.main.class('mx-auto max-w-3xl px-6 py-14').children(
      h.h1.class('text-2xl font-semibold').children('Traffic overview'),
      h.div.class('my-5 flex flex-wrap items-center gap-3').children(
        Switch(h, {
          key: 'filled-area',
          props: { id: 'filled-area', label: 'Filled area', checked: area },
          onEmit: ({ checked }) => Message.DisplayChanged({ checked }),
        }),
        Button(h, { children: ['Update data'], onPress: Message.Updated() }),
        LinkButton(h, {
          href: '/consumer?expanded=traffic',
          variant: 'ghost',
          children: ['Open full report'],
        }),
        Input(h, {
          id: 'period-start',
          type: 'date',
          name: 'periodStart',
          ariaLabel: 'Report start',
          value: periodStart,
          onUpdate: Message.PeriodChanged,
        }),
        Button(h, {
          children: [shown ? 'Hide chart' : 'Show chart'],
          variant: 'secondary',
          onPress: Message.ChartToggled(),
        }),
      ),
      shown &&
        Maximize(h, {
          key: 'traffic-card',
          props: {
            id: 'traffic-card',
            label: 'Traffic chart',
            open: route.search.expanded === 'traffic',
            ...(route.search.motion === 'live' ? { motion: 'live-content' } : {}),
          },
          onEmit: (event) =>
            event._tag === 'RequestedOpen' || event._tag === 'RequestedClose'
              ? Message.ExpandRequested({ open: event._tag === 'RequestedOpen' })
              : undefined,
          view: (parts) =>
            parts
              .root(h.div)
              .class('rounded-xl border p-4')
              .children(
                parts.trigger(h.button).class('mb-3 rounded border px-3 py-1').children('Maximize'),
                parts.content(h.dialog).children(
                  parts.close(h.button).class('mb-3 rounded border px-3 py-1').children('Close'),
                  parts.stage(h.div).children(
                    ChartStatFlow(h, {
                      key: 'requests',
                      props: { label: 'Requests', value },
                    }),
                    TimeSeriesChart(h, {
                      key: 'traffic-series',
                      props: {
                        id: 'traffic-series',
                        kind: area ? 'area' : 'line',
                        ariaLabel: 'Daily requests',
                        ...(route.search.motion === 'live'
                          ? {
                              responsive: true,
                              aspectRatio: 2,
                              terminalMarkers: [{ dataKey: 'value', radius: 6, fill: 'orange' }],
                            }
                          : { height: parts.expanded ? 430 : 290, width: 600 }),
                        data: values.map((point, index) => ({
                          date: startDate + index * day,
                          value: index === values.length - 1 ? value : point,
                        })),
                      },
                    }),
                  ),
                ),
              ),
        }),
      ReportFilters(h, { key: 'report-filters' }),
      route.search.motion === undefined && InlineFilters(h, { key: 'inline-filters' }),
      route.search.motion === undefined && ReportPeriod(h, { key: 'report-period' }),
      route.search.motion === undefined && IconToolbar(h, { key: 'icon-toolbar' }),
      route.search.motion === undefined && ControlledTabs(h, { key: 'controlled-tabs' }),
      route.search.motion === undefined && SwitchForm(h, { key: 'switch-form' }),
      route.search.motion === undefined && DateEditor(h, { key: 'date-editor' }),
      route.search.motion === undefined &&
        ScrollArea(h, {
          key: 'report-viewport',
          ariaLabel: 'Scrollable report',
          className: 'h-48 max-w-full',
          viewportClassName: 'overscroll-contain',
          children: [
            h.button.attr('type', 'button').children('Report action'),
            ...Array.from({ length: 40 }, (_, index) =>
              h.p
                .key(String(index))
                .class('h-8')
                .children(`Report row ${index + 1}`),
            ),
          ],
        }),
      route.search.motion === 'live' && ChartActionCard(h, { key: 'chart-action-card' }),
      route.search.motion === 'live' &&
        h.div.class('bg-white').children(
          [
            { label: 'Flat faded line', id: 'flat-fade', points: [40, 40, 40, 40] },
            { label: 'Single point without markers', id: 'single-fade', points: [40] },
          ].map(({ label, id, points }) =>
            TimeSeriesChart(h, {
              key: id,
              props: {
                id,
                ariaLabel: label,
                kind: 'line',
                width: 500,
                height: 180,
                yDomain: [0, 100],
                series: [
                  {
                    kind: 'line',
                    dataKey: 'value',
                    color: '#ff00ff',
                    strokeWidth: 4,
                    fadeEdges: true,
                    showMarkers: false,
                  },
                ],
                data: points.map((value, index) => ({ date: startDate + index * day, value })),
              },
            }),
          ),
          ChartBrush(h, {
            key: 'flat-brush',
            props: {
              id: 'flat-brush',
              ariaLabel: 'Flat line brush',
              dataKey: 'value',
              selection: { start: startDate, end: startDate + day },
              line: { horizontalInset: 40 },
              color: '#ff00ff',
              width: 500,
              data: [0, 1, 2, 3].map((index) => ({ date: startDate + index * day, value: 40 })),
            },
          }),
        ),
    ),
})
