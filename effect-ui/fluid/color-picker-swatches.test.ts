import { test, expect } from 'bun:test'
import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { Window } from 'happy-dom'
import { ColorPicker } from './color-picker.js'

test('swatches SSR preserves accessible names, first equivalent numeric selection, alpha and disabled cells', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(ColorPicker, {
        id: 'swatches-ssr',
        value: 'rgba(255,255,255,0.5)',
        disabled: true,
        swatches: [
          '#fff',
          '#ffffff80',
          { color: 'rgba(255, 255, 255, 0.5)', label: 'Half white' },
          { color: 'tomato', label: 'Warm tomato' },
        ],
      })
      const window = new Window()
      window.document.body.innerHTML = html
      const cells = [...window.document.querySelectorAll('[data-color-swatch]')]
      expect(cells.map((cell) => cell.getAttribute('aria-label'))).toEqual([
        'Select color #fff',
        'Select color #ffffff80',
        'Half white',
        'Warm tomato',
      ])
      expect(cells.map((cell) => cell.getAttribute('aria-pressed'))).toEqual([
        'false',
        'true',
        'false',
        'false',
      ])
      expect(cells.every((cell) => cell.hasAttribute('disabled'))).toBe(true)
      expect(cells[3]?.querySelector('span span')?.getAttribute('style')).toContain(
        'background-color:tomato',
      )
      yield* Effect.promise(() => window.happyDOM.close())
    }),
  ))
