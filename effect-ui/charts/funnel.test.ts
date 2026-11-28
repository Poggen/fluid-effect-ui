import { describe, expect, test } from 'bun:test'
import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { Window } from 'happy-dom'
import { FunnelChart } from './funnel'

describe('native Funnel SSR contract', () => {
  test('server output preserves original geometry, gradients, labels and orientation without browser globals', async () => {
    const { html } = await Effect.runPromise(
      HtmlServer.renderToHtml(FunnelChart, {
        id: 'conversion',
        ariaLabel: 'Conversion',
        ariaDescription: 'People completing each step',
        orientation: 'vertical',
        layers: 2,
        labelLayout: 'grouped',
        grid: true,
        data: [
          {
            label: 'Visited',
            value: 100,
            displayValue: '100 people',
            gradient: [
              { offset: 0, color: 'red' },
              { offset: 1, color: 'blue' },
            ],
          },
          { label: 'Signed in', value: 25 },
        ],
      }),
    )
    const window = new Window()
    try {
      window.document.body.innerHTML = html
      const svg = window.document.querySelector('svg[role=img]')
      expect(svg?.getAttribute('aria-label')).toBe('Conversion')
      expect(svg?.getAttribute('aria-description')).toBe('People completing each step')
      expect(svg?.getAttribute('viewBox')).toBe('0 0 640 1152')
      expect(window.document.querySelectorAll('.bkm-stages > .bkm-fs')).toHaveLength(2)
      expect(window.document.querySelectorAll('.bkm-ring')).toHaveLength(4)
      expect(window.document.querySelector('linearGradient[id^="conversion-"]')).not.toBeNull()
      expect(window.document.body.textContent).toContain('100 people')
      expect(window.document.body.textContent).toContain('25%')
    } finally {
      await window.happyDOM.close()
    }
  })
  test('empty data emits no chart surface or accessible chart', async () => {
    const { html } = await Effect.runPromise(
      HtmlServer.renderToHtml(FunnelChart, { id: 'empty', data: [] }),
    )
    expect(html).not.toContain('role="img"')
    expect(html).not.toContain('bkm-stages')
  })
})
