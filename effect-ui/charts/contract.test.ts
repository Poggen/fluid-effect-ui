import { describe, expect, test } from 'bun:test'
import { HtmlServer } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { Window } from 'happy-dom'
import { TimeSeriesProps } from './time-series'
import { buildTimeSeriesDefinition } from '../chart-core/cartesian/definition'
import { createChartRuntime } from '@tanstack/charts/runtime'
import type { SceneNode } from '@tanstack/charts'
import { ChartStatFlow, TimeSeriesChart } from './index'

describe('native chart server contract', () => {
  test('server rendering exposes all data without a DOM or chart mount', async () => {
    const { html } = await Effect.runPromise(
      HtmlServer.renderToHtml(TimeSeriesChart, {
        id: 'traffic',
        kind: 'area',
        ariaLabel: 'Traffic by time',
        data: [
          { date: 0, value: 17 },
          { date: 1000, value: 29 },
        ],
      }),
    )
    expect(html).toContain('<svg')
    expect(html).toContain('<path')
    expect(html).toContain('aria-label="Traffic by time"')
    expect(html).toContain('<caption>Traffic by time</caption>')
    expect(html).toContain('<td>17</td>')
    expect(html).toContain('<td>29</td>')
  })

  test('mixed series preserve original Bklit paths, labels, gradients and complete SSR data', async () => {
    const props = Schema.decodeUnknownSync(TimeSeriesProps)({
      id: 'multiple-series',
      kind: 'line',
      ariaLabel: 'Traffic & failures',
      width: 720,
      height: 320,
      yDomain: [0, 50],
      data: [
        { date: 0, requests: 17, errors: 4 },
        { date: 1000, requests: 29, errors: 7 },
      ],
      series: [
        {
          dataKey: 'requests',
          label: 'Requests',
          kind: 'area',
          color: '#abc123',
          fillOpacity: 0.2,
        },
        {
          dataKey: 'errors',
          label: 'Failures',
          kind: 'line',
          color: '#f00',
          strokeWidth: 4,
          showMarkers: true,
        },
      ],
    })
    const { html } = await Effect.runPromise(HtmlServer.renderToHtml(TimeSeriesChart, props))
    const window = new Window()
    window.document.body.innerHTML = html
    const svg = window.document.querySelector('svg[role="img"]')
    expect(svg?.getAttribute('viewBox')).toBe('0 0 720 320')
    expect(svg?.getAttribute('aria-label')).toBe('Traffic & failures')
    expect(window.document.querySelector('thead')?.textContent).toBe('TimeRequestsFailures')
    expect([...window.document.querySelectorAll('td')].map((cell) => cell.textContent)).toEqual([
      '17',
      '4',
      '29',
      '7',
    ])

    // Independent checked baseline compiler contract; a changed mapping or
    // approximated native SVG must fail against the original geometry.
    const runtime = createChartRuntime<(typeof props.data)[number], Date, number>()
    try {
      const scene = runtime.render(
        buildTimeSeriesDefinition(props.data, {
          id: props.id,
          x: (row) => new Date(row.date),
          yDomain: [0, 50],
          children: [
            {
              kind: 'area',
              props: { dataKey: 'requests', stroke: '#abc123', fill: '#abc123', fillOpacity: 0.2 },
            },
            {
              kind: 'line',
              props: {
                dataKey: 'errors',
                stroke: '#f00',
                fill: '#f00',
                strokeWidth: 4,
                showMarkers: true,
              },
            },
            { kind: 'xAxis', props: {} },
            { kind: 'yAxis', props: {} },
            { kind: 'grid', props: {} },
          ],
        }),
        { width: 720, height: 320 },
      )
      const visit = (node: SceneNode): void => {
        const element = [...(svg?.querySelectorAll('[data-ts-key]') ?? [])].find(
          (candidate) => candidate.getAttribute('data-ts-key') === node.key,
        )
        expect(element).toBeDefined()
        if (node.kind === 'group') node.children.forEach(visit)
        if ((node.kind === 'polyline' || node.kind === 'area') && node.path !== undefined) {
          expect(element?.getAttribute('d')).toBe(node.path)
        }
        if (node.kind === 'label') expect(element?.textContent).toBe(node.text)
      }
      scene.nodes.forEach(visit)
      for (const gradient of scene.gradients) {
        expect(svg?.querySelector(`[id="multiple-series-${gradient.id}"]`)).not.toBeNull()
      }
      expect(svg?.querySelectorAll('circle').length).toBeGreaterThan(0)
    } finally {
      runtime.destroy()
      await window.happyDOM.close()
    }
  })

  test('StatFlow renders affixes, precision and accessible formatted value on the server', async () => {
    const { html } = await Effect.runPromise(
      HtmlServer.renderToHtml(ChartStatFlow, {
        value: 12.5,
        label: 'Requests',
        prefix: '+',
        suffix: '/s',
        formatOptions: { minimumFractionDigits: 2, maximumFractionDigits: 2 },
      }),
    )
    expect(html).toContain('aria-label="+12.50/s"')
    expect(html).toContain('>+12.50/s</fk-bklit-stat-value>')
    expect(html).toContain('>Requests</span>')
  })
})
