import { describe, expect, test } from 'bun:test'
import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { Window } from 'happy-dom'
import { PieChart, RingChart } from './pie-ring'

const data = [
  { label: 'Alpha', value: 40, color: '#f00' },
  { label: 'Beta', value: 60, color: '#00f' },
]
describe('native polar server contract', () => {
  test('Pie retains source paths, scoped paints, center, accessibility and explicit slice options', () =>
    Effect.runPromise(
      Effect.gen(function* () {
        const { html } = yield* HtmlServer.renderToHtml(PieChart, {
          id: 'pie',
          data: [
            { ...data[0], label: 'Alpha', value: 40, fill: 'url(#paint)' },
            data[1] ?? { label: 'Beta', value: 60 },
          ],
          size: 320,
          innerRadius: 60,
          centers: [{ prefix: '$', defaultLabel: 'Revenue' }],
          slices: [{ index: 0, hoverEffect: 'grow', showGlow: false }],
          resources: [
            {
              id: 'paint',
              stops: [
                { offset: '0%', color: 'red' },
                { offset: '100%', color: 'blue' },
              ],
            },
          ],
          ariaLabel: 'Revenue share',
          ariaDescription: 'Two categories',
        })
        const window = new Window()
        window.document.body.innerHTML = html
        expect(window.document.querySelectorAll('path')).toHaveLength(2)
        expect(window.document.querySelector('svg[role=img]')?.getAttribute('aria-label')).toBe(
          'Revenue share',
        )
        expect(
          window.document.querySelector('svg[role=img]')?.getAttribute('aria-description'),
        ).toBe('Two categories')
        expect(window.document.querySelector('path[fill="url(#pie-paint)"]')).not.toBeNull()
        expect(window.document.getElementById('pie-paint')).not.toBeNull()
        expect(window.document.querySelector('[data-slot=center-stat]')?.textContent).toBe(
          '$100Revenue',
        )
        yield* Effect.promise(() => window.happyDOM.close())
      }),
    ))
  test('Ring source geometry and controlled center focus render without browser globals', () =>
    Effect.runPromise(
      Effect.gen(function* () {
        const { html } = yield* HtmlServer.renderToHtml(RingChart, {
          id: 'ring',
          data: data.map((row) => ({ ...row, maxValue: 100 })),
          size: 320,
          hoveredIndex: 1,
          centers: [{ suffix: '%' }],
          rings: [{ index: 0, lineCap: 'butt' }],
        })
        const window = new Window()
        window.document.body.innerHTML = html
        expect(window.document.querySelectorAll('path')).toHaveLength(4)
        expect(window.document.querySelector('[data-slot=center-stat]')?.textContent).toBe(
          '60%Beta',
        )
        expect(window.document.querySelector('svg[role=img]')?.getAttribute('viewBox')).toBe(
          '0 0 320 320',
        )
        yield* Effect.promise(() => window.happyDOM.close())
      }),
    ))
})
