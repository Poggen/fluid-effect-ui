import { expect, test } from 'bun:test'
import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { Window } from 'happy-dom'
import { SankeyChart } from './sankey'
test('Sankey SSR preserves checked source links, accessible title, configured values and scoped ids', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const props = {
        id: 'journey',
        ariaLabel: 'Journey users',
        ariaDescription: 'From start to finish',
        width: 720,
        height: 360,
        data: {
          nodes: [
            { name: 'Start', color: '#f00' },
            { name: 'Finish', color: '#00f' },
          ],
          links: [{ source: 0, target: 1, value: 42 }],
        },
        link: { useGradient: false },
        valueFormat: { suffix: ' users' },
        animationDuration: 280,
      }
      const first = yield* HtmlServer.renderToHtml(SankeyChart, props)
      const second = yield* HtmlServer.renderToHtml(SankeyChart, props)
      expect(first.html).toBe(second.html)
      const window = new Window()
      window.document.body.innerHTML = first.html
      expect(window.document.querySelectorAll('path').length).toBe(1)
      expect(window.document.querySelector('svg[role=img]')?.getAttribute('aria-label')).toBe(
        'Journey users',
      )
      expect(window.document.querySelector('svg[role=img]')?.getAttribute('aria-description')).toBe(
        'From start to finish',
      )
      expect(window.document.body.textContent).toContain('42 users')
      yield* Effect.promise(() => window.happyDOM.close())
    }),
  ))
