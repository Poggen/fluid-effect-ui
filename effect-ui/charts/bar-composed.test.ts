import { describe, expect, test } from 'bun:test'
import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { Window } from 'happy-dom'
import { BarChart, ComposedChart, BarChartProps } from './bar-composed'

describe('native Bar/Composed server contract', () => {
  test('Bar grouped, stacked, horizontal, squares and perspective render original scene geometry with accessible names', async () => {
    for (const variant of ['grouped', 'stacked', 'horizontal', 'squares', 'depth']) {
      const layers: BarChartProps['layers'] =
        variant === 'squares'
          ? [
              {
                kind: 'barSquares' as const,
                props: {
                  dataKey: 'value',
                  fill: 'red',
                  useGradient: true,
                  gradientStops: [
                    { offset: 0, color: 'red' },
                    { offset: 100, color: 'blue' },
                  ],
                },
              },
            ]
          : variant === 'depth'
            ? [
                { kind: 'barDepthProvider' as const, props: {} },
                { kind: 'barDepthBack' as const, props: { dataKey: 'value', color: 'red' } },
                {
                  kind: 'bar' as const,
                  props: { dataKey: 'value', fill: 'red', perspective: true },
                },
                { kind: 'barDepthFront' as const, props: { dataKey: 'value' } },
              ]
            : [
                { kind: 'bar' as const, props: { dataKey: 'value', fill: 'red' } },
                { kind: 'bar' as const, props: { dataKey: 'other', fill: 'blue' } },
              ]
      const { html } = await Effect.runPromise(
        HtmlServer.renderToHtml(BarChart, {
          id: `bar-${variant}`,
          ariaLabel: `Revenue ${variant}`,
          width: 640,
          height: 320,
          data: [
            { name: 'Alpha', value: 20, other: 10 },
            { name: 'Beta', value: 60, other: 40 },
          ],
          layers: [...layers, { kind: 'barXAxis', props: {} }],
          stacked: variant === 'stacked',
          orientation: variant === 'horizontal' ? 'horizontal' : 'vertical',
        }),
      )
      const window = new Window()
      window.document.body.innerHTML = html
      const svg = window.document.querySelector('svg[role=img]')
      expect(svg?.getAttribute('aria-label')).toBe(`Revenue ${variant}`)
      expect(svg?.querySelectorAll('path,rect').length).toBeGreaterThan(0)
      expect(
        window.document.querySelector('[data-bkm-bar-category-x-axis]')?.textContent,
      ).toContain('Alpha')
      if (variant === 'squares') {
        expect(window.document.querySelectorAll('linearGradient')).toHaveLength(4)
        const paints = [...window.document.querySelectorAll('[fill]')]
          .map((node) => node.getAttribute('fill'))
          .filter((value) => value?.startsWith('url(#'))
        expect(paints.length).toBeGreaterThan(0)
        for (const paint of paints)
          expect(window.document.getElementById(paint?.slice(5, -1) ?? '')).not.toBeNull()
      }
      expect(html).not.toContain('NaN')
      expect(html).not.toContain('undefined')
      await window.happyDOM.close()
    }
  })
  test('Horizontal Bar formats the numeric ticks and paints a value reference across the categorical range', async () => {
    const { html } = await Effect.runPromise(
      HtmlServer.renderToHtml(BarChart, {
        id: 'horizontal-cost',
        ariaLabel: 'Weekly costs',
        data: [
          { name: 'Alpha', cost: 20 },
          { name: 'Beta', cost: 50 },
        ],
        orientation: 'horizontal',
        yDomain: [0, 100],
        layers: [
          { kind: 'bar', props: { dataKey: 'cost' } },
          { kind: 'barXAxis', props: { type: 'number', unit: 'currency' } },
          { kind: 'barYAxis', props: {} },
          { kind: 'referenceArea', props: { y1: 30, y2: 60, stroke: '#16a34a' } },
        ],
      }),
    )
    const window = new Window()
    try {
      window.document.body.innerHTML = html
      const svg = window.document.querySelector('svg[role=img]')
      expect(svg?.textContent).toContain('$20.00')
      const edges = [...window.document.querySelectorAll('line[stroke="#16a34a"]')]
      expect(edges).toHaveLength(2)
      for (const edge of edges) {
        expect(edge.getAttribute('x1')).toBe(edge.getAttribute('x2'))
        expect(Number(edge.getAttribute('y2')) - Number(edge.getAttribute('y1'))).toBe(240)
      }
    } finally {
      await window.happyDOM.close()
    }
  })
  test('Composed keeps mixed bars and line in one scene with stable date coordinates', async () => {
    const { html } = await Effect.runPromise(
      HtmlServer.renderToHtml(ComposedChart, {
        id: 'mixed',
        ariaLabel: 'Revenue and profit',
        data: [
          { date: 1704067200000, revenue: 20, profit: 5 },
          { date: 1704153600000, revenue: 50, profit: 15 },
        ],
        layers: [
          {
            kind: 'gradient',
            props: {
              id: 'revenue-fill',
              type: 'linear',
              stops: [
                { offset: 0, color: 'red' },
                { offset: 1, color: 'blue' },
              ],
            },
          },
          { kind: 'seriesBar', props: { dataKey: 'revenue', fill: 'url(#revenue-fill)' } },
          { kind: 'line', props: { dataKey: 'profit', stroke: 'blue' } },
        ],
      }),
    )
    const window = new Window()
    window.document.body.innerHTML = html
    const svg = window.document.querySelector('svg[role=img]')
    expect(svg?.querySelectorAll('rect').length).toBeGreaterThanOrEqual(2)
    expect(svg?.querySelector('path[stroke=blue]')).not.toBeNull()
    expect(svg?.querySelector('rect[fill="url(#mixed-revenue-fill)"]')).not.toBeNull()
    expect(window.document.getElementById('mixed-revenue-fill')).not.toBeNull()
    expect(html).not.toContain('NaN')
    await window.happyDOM.close()
  })
})
