import { describe, expect, test } from 'bun:test'
import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { Window } from 'happy-dom'
import { Gauge, type GaugeProps } from './gauge'

const render = (props: GaugeProps) => Effect.runPromise(HtmlServer.renderToHtml(Gauge, props))

describe('native Gauge server contract', () => {
  test('fluid arc keeps source sizing, notches, radius, accessible value and intro label', async () => {
    const { html } = await render({ id: 'arc', value: 65, centerValue: 845, width: 200 })
    const window = new Window()
    window.document.body.innerHTML = html
    expect(window.document.querySelectorAll('svg')).toHaveLength(1)
    expect(window.document.querySelectorAll('path')).toHaveLength(66)
    expect(window.document.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 640 487.62')
    expect(window.document.querySelector('svg')?.getAttribute('aria-label')).toBe('Gauge: 65%')
    expect(window.document.querySelector('svg')?.getAttribute('tabindex')).toBe('-1')
    expect(window.document.querySelector('.ts-bkm-center-stat-label')?.textContent).toBe('Total')
    expect(window.document.querySelector('.ts-bkm-gauge-arc-value')?.textContent).toBe('0')
    expect(window.document.querySelector('style')?.textContent).toContain('@keyframes')
    await window.happyDOM.close()
  })
  test('linear scrubbing keeps immediate geometry and labeled placement without entrance styles', async () => {
    const { html } = await render({
      id: 'linear',
      orientation: 'linear',
      value: 50,
      totalNotches: 4,
      width: 240,
      height: 24,
      geometryScrubbing: true,
      centerValue: 12.5,
      prefix: '$',
      labelPlacement: 'right',
      formatOptions: { minimumFractionDigits: 2 },
      ariaLabel: 'Budget remaining',
    })
    const window = new Window()
    window.document.body.innerHTML = html
    expect(window.document.querySelectorAll('path')).toHaveLength(6)
    expect(window.document.querySelector('svg')?.getAttribute('viewBox')).toBe('0 0 240 24')
    expect(window.document.querySelector('svg')?.getAttribute('aria-label')).toBe(
      'Budget remaining',
    )
    expect(window.document.querySelector('.ts-bkm-gauge-linear-stat-value')?.textContent).toBe(
      '$12.50',
    )
    expect(window.document.querySelector('style')).toBeNull()
    expect(window.document.querySelector('[data-bkm-gn]')).toBeNull()
    await window.happyDOM.close()
  })
  test('multiple gradient gauges scope paints to each stable id', async () => {
    const window = new Window()
    for (const id of ['alpha', 'beta']) {
      const { html } = await render({ id, value: 50, useGradient: true, notchCornerRadius: 4 })
      window.document.body.insertAdjacentHTML('beforeend', html)
    }
    for (const id of ['alpha', 'beta']) {
      expect(window.document.getElementById(`${id}-gauge-theme-active`)).not.toBeNull()
      expect(
        window.document.querySelector(
          `[data-effect-gauge="${id}"] path[fill="url(#${id}-gauge-theme-active)"]`,
        ),
      ).not.toBeNull()
    }
    await window.happyDOM.close()
  })
})
