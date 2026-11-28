import { expect, test } from 'bun:test'
import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { Window } from 'happy-dom'
import { TimeSeriesChart, type TimeSeriesProps } from './time-series'
import { BarChart } from './bar-composed'

const day = 86_400_000,
  start = Date.UTC(2026, 9, 1)
const data = Array.from({ length: 22 }, (_, i) => ({
  date: start + i * day,
  value: i + 20,
  low: i === 8 ? null : i + 10,
  high: i === 8 ? null : i + 40,
}))
const props: TimeSeriesProps = {
  id: 'guides',
  ariaLabel: 'Project progress and uncertainty',
  width: 640,
  height: 300,
  kind: 'line',
  data,
  series: [],
  tooltip: {},
  bands: [
    { lowerKey: 'low', upperKey: 'high', label: 'Range', fillType: 'pattern', fadeEdges: true },
  ],
  weekends: [{ utc: true }],
  deadlines: [{ date: start + 14 * day, label: 'Due Oct 15' }],
  trendLines: [{ dataKey: 'value', strokeStyle: 'gradient' }],
}
test('guide SSR retains a standalone range, truthful table, gap, exact paint resources and ordered date/trend layers', async () => {
  const { html } = await Effect.runPromise(HtmlServer.renderToHtml(TimeSeriesChart, props))
  const window = new Window()
  window.document.body.innerHTML = html
  const svg = window.document.querySelector('svg[role=img]')
  expect(svg?.getAttribute('aria-label')).toBe(props.ariaLabel)
  expect(svg?.querySelectorAll('.chart-band path[fill]')).toHaveLength(6)
  expect(svg?.querySelectorAll('.chart-weekends path')).toHaveLength(3)
  expect(svg?.querySelector('.chart-deadline text')?.textContent).toBe('Due Oct 15')
  expect(svg?.querySelectorAll('.chart-trend-line path')).toHaveLength(1)
  expect(svg?.querySelector('.chart-band')?.getAttribute('transform')).toBe('translate(40 40)')
  expect(window.document.querySelector('thead')?.textContent).toBe('TimeRange')
  expect(window.document.querySelectorAll('tbody tr')).toHaveLength(22)
  expect(window.document.querySelectorAll('pattern').length).toBeGreaterThan(0)
  expect(window.document.querySelectorAll('mask').length).toBeGreaterThan(0)
  const ids = [...window.document.querySelectorAll('[id]')].map((node) => node.id)
  expect(new Set(ids).size).toBe(ids.length)
  for (const node of window.document.querySelectorAll('[fill],[stroke]'))
    for (const name of ['fill', 'stroke']) {
      const value = node.getAttribute(name),
        id = value?.match(/^url\(#(.+)\)$/u)?.[1]
      if (id) expect(window.document.getElementById(id)).not.toBeNull()
    }
  expect(html).not.toContain('NaN')
  const zoom = await Effect.runPromise(
    HtmlServer.renderToHtml(TimeSeriesChart, {
      ...props,
      id: 'zoom',
      xDomain: [start + 4 * day, start + 11 * day],
    }),
  )
  window.document.body.innerHTML = zoom.html
  expect(window.document.querySelectorAll('.chart-weekends path')).toHaveLength(1)
  await window.happyDOM.close()
})
test('category guides retain complete weekend slots, vertical deadline and horizontal regression', async () => {
  for (const horizontal of [false, true]) {
    const { html } = await Effect.runPromise(
      HtmlServer.renderToHtml(BarChart, {
        id: `bar-guide-${horizontal}`,
        ariaLabel: 'Daily issues',
        width: 640,
        height: 320,
        data: data.map((row) => ({ ...row, date: new Date(row.date).toISOString().slice(0, 10) })),
        xDataKey: 'date',
        orientation: horizontal ? 'horizontal' : 'vertical',
        layers: [
          { kind: 'bar', props: { dataKey: 'value' } },
          { kind: 'weekends', props: { utc: true } },
          { kind: 'deadline', props: { date: start + 14 * day, label: 'Due' } },
          { kind: 'trendLine', props: { dataKey: 'value' } },
        ],
      }),
    )
    const window = new Window()
    window.document.body.innerHTML = html
    expect(window.document.querySelectorAll('.chart-weekends path')).toHaveLength(3)
    expect(window.document.querySelectorAll('.chart-trend-line path')).toHaveLength(1)
    expect(window.document.querySelectorAll('.chart-deadline text')).toHaveLength(
      horizontal ? 0 : 1,
    )
    expect(html).not.toContain('NaN')
    await window.happyDOM.close()
  }
})
