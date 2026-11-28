import { expect, test } from 'bun:test'
import { HtmlServer } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { Window } from 'happy-dom'
import { TimeSeriesChart, TimeSeriesProps } from './time-series'

const reportProps: TimeSeriesProps = {
  id: 'report',
  kind: 'line',
  ariaLabel: 'Spend and participation',
  ariaDescription: 'Daily report',
  width: 720,
  height: 280,
  animationDuration: 280,
  yDomainTween: false,
  xDataKey: 'epoch',
  unit: 'currency',
  secondaryUnit: 'percent',
  data: [
    {
      date: 0,
      epoch: 0,
      category: 'First day',
      detail: 'Billable seats',
      spend: 125.25,
      participation: 12.5,
    },
    {
      date: 1000,
      epoch: 1000,
      category: 'Second day',
      detail: 'Unavailable observation',
      spend: null,
      participation: 25,
    },
    { date: 2000, epoch: 2000, category: 'Third day', spend: 500, participation: 50 },
    { date: 3000, epoch: 3000, category: 'Fourth day', participation: 75 },
    { date: 4000, epoch: 4000, category: 'Fifth day', spend: 750, participation: 100 },
  ],
  series: [
    {
      dataKey: 'spend',
      kind: 'line',
      label: 'Spend',
      color: '#123456',
      showMarkers: true,
      fadeEdges: false,
    },
    {
      dataKey: 'participation',
      kind: 'line',
      label: 'Participation',
      color: '#654321',
      yAxisId: 'right',
      fadeEdges: false,
    },
  ],
  yAxes: [
    { yAxisId: 'left', orientation: 'left', domain: [0, 1000], unit: 'currency' },
    { yAxisId: 'right', orientation: 'right', domain: [0, 100], unit: 'percent' },
  ],
  referenceAreas: [{ y1: 250, y2: 250, fillOpacity: 0, stroke: '#ff00ff', fadeEdges: false }],
  tooltip: { titleDataKey: 'category' },
}

test('report SSR retains metadata, nullable gaps, units, secondary scales and source reference marks', async () => {
  const props = Schema.decodeUnknownSync(TimeSeriesProps)(reportProps)
  const { html } = await Effect.runPromise(HtmlServer.renderToHtml(TimeSeriesChart, props))
  const window = new Window()
  window.document.body.innerHTML = html
  const svg = window.document.querySelector('svg[role=img]')
  expect(svg?.getAttribute('aria-label')).toBe('Spend and participation')
  expect(svg?.getAttribute('aria-description')).toBe('Daily report')
  const table = window.document.querySelector('table')
  expect(table?.querySelector('thead')?.textContent).toBe('TimeSpendParticipationDetail')
  const rows = [...window.document.querySelectorAll('tbody tr')]
  expect(rows[0]?.textContent).toBe('First day$125.2512.5%Billable seats')
  expect(rows[1]?.textContent).toBe('Second dayUnknown25%Unavailable observation')
  expect(rows[3]?.textContent).toBe('Fourth dayUnknown75%')
  expect(svg?.textContent).toContain('$1,000.00')
  expect(svg?.textContent).toContain('100%')
  const spend = new Set(
    [...window.document.querySelectorAll('path[stroke="#123456"]')].map((path) =>
      path.getAttribute('d'),
    ),
  )
  expect(spend.size).toBe(3)
  expect(svg?.querySelector('[stroke="#ff00ff"]')).not.toBeNull()
  expect(html).not.toContain('NaN')
  await window.happyDOM.close()
})

test('limits the accessible table preview while keeping the complete SSR chart', async () => {
  const [full, preview] = await Promise.all([
    Effect.runPromise(HtmlServer.renderToHtml(TimeSeriesChart, reportProps)),
    Effect.runPromise(
      HtmlServer.renderToHtml(TimeSeriesChart, { ...reportProps, fallbackTableRowLimit: 2 }),
    ),
  ])
  const window = new Window()
  window.document.body.innerHTML = full.html
  const svg = window.document.querySelector('svg[role=img]')?.outerHTML
  expect(window.document.querySelectorAll('tbody tr')).toHaveLength(5)

  window.document.body.innerHTML = preview.html
  expect(window.document.querySelector('svg[role=img]')?.outerHTML).toBe(svg)
  expect(window.document.querySelector('caption')?.textContent).toBe(
    'Spend and participation (Showing 2 of 5 rows)',
  )
  expect(
    Array.from(window.document.querySelectorAll('tbody th'), (cell) => cell.textContent),
  ).toEqual(['First day', 'Second day'])
  await window.happyDOM.close()
})

test('null Area observations stay gaps alongside complete secondary Line geometry', async () => {
  const { html } = await Effect.runPromise(
    HtmlServer.renderToHtml(TimeSeriesChart, {
      ...reportProps,
      kind: 'area',
      series: [
        { dataKey: 'spend', kind: 'area', label: 'Spend', color: '#123456', fadeEdges: false },
        {
          dataKey: 'participation',
          kind: 'line',
          label: 'Participation',
          color: '#654321',
          yAxisId: 'right',
          fadeEdges: false,
        },
      ],
    }),
  )
  const window = new Window()
  window.document.body.innerHTML = html
  const spend = new Set(
    [...window.document.querySelectorAll('path[stroke="#123456"]')].map((path) =>
      path.getAttribute('d'),
    ),
  )
  const participation = new Set(
    [...window.document.querySelectorAll('path[stroke="#654321"]')].map((path) =>
      path.getAttribute('d'),
    ),
  )
  expect(spend.size).toBe(3)
  expect(participation.size).toBe(1)
  expect(window.document.querySelector('tbody')?.textContent).toContain('Second dayUnknown25%')
  await window.happyDOM.close()
})

test('SSR paints serializable grouped event markers in a responsive aspect-ratio frame', async () => {
  const { width: _width, height: _height, ...trafficProps } = reportProps
  const props = Schema.decodeUnknownSync(TimeSeriesProps)({
    ...trafficProps,
    responsive: true,
    aspectRatio: 2,
    eventMarkers: {
      items: [
        { date: 0, icon: '✓', title: 'First release', href: '#release' },
        { date: 0, icon: '+', title: 'Second release', href: 'https://example.com' },
        { date: 2000, icon: '!', title: 'Notice', href: '#notice' },
      ],
    },
  })
  const { html } = await Effect.runPromise(HtmlServer.renderToHtml(TimeSeriesChart, props))
  const window = new Window()
  window.document.body.innerHTML = html
  const chart = window.document.querySelector('[data-chart-fallback] [data-bkm-kit]')
  expect(chart?.getAttribute('style')).toContain('aspect-ratio:2')
  const svg = chart?.querySelector('svg[role=img]')
  expect(svg?.getAttribute('viewBox')).toBe('0 0 640 320')
  expect(svg?.querySelectorAll('.bkm-evt')).toHaveLength(2)
  expect(svg?.querySelectorAll('.bkm-evt-cluster .bkm-evt-act')).toHaveLength(2)
  expect(
    svg
      ?.querySelector('.bkm-evt:not(.bkm-evt-cluster) .bkm-evt-hit')
      ?.classList.contains('bkm-evt-act'),
  ).toBe(true)
  expect(Schema.is(TimeSeriesProps)({ ...props, aspectRatio: 0 })).toBe(false)
  expect(
    Schema.is(TimeSeriesProps)({
      ...props,
      eventMarkers: {
        items: [{ date: 0, icon: '!', title: 'Invalid', href: 'javascript:void(0)' }],
      },
    }),
  ).toBe(false)
  await window.happyDOM.close()
})
