import { expect, test } from 'bun:test'
import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { Window } from 'happy-dom'
import { HeatmapChart } from './heatmap'

test('Heatmap uses the checked cell scene for deterministic accessible SSR and observed blanks', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const props = {
        id: 'calendar',
        currentDate: new Date(2026, 10, 27).getTime(),
        ariaLabel: 'Observed requests',
        ariaDescription: 'Blank dates are unobserved',
        data: [
          {
            bin: 0,
            bins: Array.from({ length: 7 }, (_, bin) => ({
              bin,
              date: new Date(2026, 10, 1 + bin).getTime(),
              count: bin % 5,
              observed: bin !== 6,
              tooltipLabel: 'Precise raw value',
            })),
          },
        ],
        xAxis: true,
        yAxis: {},
        tooltip: {},
        animationDuration: 280,
      }
      const first = yield* HtmlServer.renderToHtml(HeatmapChart, props)
      const second = yield* HtmlServer.renderToHtml(HeatmapChart, props)
      expect(first.html).toBe(second.html)
      const window = new Window()
      window.document.body.innerHTML = first.html
      expect(window.document.querySelectorAll('rect').length).toBe(6)
      expect(window.document.querySelector('svg[role=img]')?.getAttribute('aria-label')).toBe(
        'Observed requests',
      )
      expect(window.document.querySelector('svg[role=img]')?.getAttribute('aria-description')).toBe(
        'Blank dates are unobserved',
      )
      yield* Effect.promise(() => window.happyDOM.close())
    }),
  ))
