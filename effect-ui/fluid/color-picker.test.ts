import { expect, test } from 'bun:test'
import { HtmlServer } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { Window } from 'happy-dom'
import { ColorPicker, ColorPickerProps } from './color-picker.js'

test('core picker SSR preserves source HSV geometry, hex/alpha formatting and Fluid Select', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      for (const shape of ['rounded', 'pill', 'sharp'] as const)
        for (const size of ['default', 'compact'] as const) {
          const { html } = yield* HtmlServer.renderToHtml(ColorPicker, {
            id: `picker-${shape}-${size}`,
            value: '#ff008080',
            shape,
            size,
          })
          const window = new Window()
          window.document.body.innerHTML = html
          const root = window.document.querySelector('[data-slot=color-picker]')
          expect(root?.getAttribute('style')).toContain('width:280px')
          const square = window.document.querySelector('[data-color-square]')
          expect(square?.getAttribute('role')).toBe('application')
          expect(square?.getAttribute('style')).toContain('height:156px')
          expect(
            window.document.querySelector('[data-color-input=hex]')?.getAttribute('value'),
          ).toBe('FF008080')
          expect(
            window.document.querySelector('[data-color-input=alphaPercent]')?.getAttribute('value'),
          ).toBe('50%')
          expect(window.document.querySelectorAll('input[role=slider]')).toHaveLength(2)
          expect(
            window.document
              .querySelector('[data-fluid-select-trigger]')
              ?.getAttribute('aria-label'),
          ).toBe('Color format')
          expect(window.document.querySelectorAll('select')).toHaveLength(0)
          yield* Effect.promise(() => window.happyDOM.close())
        }
    }),
  ))

test('controlled RGB and disabled SSR expose source channel labels and bounds', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(ColorPicker, {
        id: 'rgb',
        value: 'rgba(12, 34, 56, 0.25)',
        format: 'rgb',
        disabled: true,
      })
      const window = new Window()
      window.document.body.innerHTML = html
      expect(
        [...window.document.querySelectorAll('[data-color-input]')].map((input) => [
          input.getAttribute('aria-label'),
          input.getAttribute('value'),
          input.hasAttribute('disabled'),
        ]),
      ).toEqual([
        ['Red', '12', true],
        ['Green', '34', true],
        ['Blue', '56', true],
        ['Alpha', '25%', true],
      ])
      expect(window.document.querySelector('[data-color-square]')?.getAttribute('tabindex')).toBe(
        '-1',
      )
      expect(window.document.querySelector('input[aria-label=Hue]')?.getAttribute('max')).toBe(
        '360',
      )
      expect(
        window.document.querySelector('input[role=slider][aria-label=Alpha]')?.getAttribute('max'),
      ).toBe('100')
      yield* Effect.promise(() => window.happyDOM.close())
    }),
  ))

test('unsupported color values and display formats fail at the typed boundary', () => {
  expect(() =>
    Schema.decodeUnknownSync(ColorPickerProps)({ id: 'invalid', value: 'var(--accent)' }),
  ).toThrow()
  expect(() =>
    Schema.decodeUnknownSync(ColorPickerProps)({ id: 'invalid', value: '#fff', format: 'cmyk' }),
  ).toThrow()
})

test('HSL and OKLCH SSR expose matching source channels and initial blue values', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      for (const [format, expected] of [
        [
          'hsl',
          [
            ['Hue', '222'],
            ['Saturation', '100'],
            ['Lightness', '71'],
            ['Alpha', '100%'],
          ],
        ],
        [
          'oklch',
          [
            ['Lightness', '69'],
            ['Chroma', '0.16'],
            ['Hue', '265'],
            ['Alpha', '100%'],
          ],
        ],
      ] as const) {
        const { html } = yield* HtmlServer.renderToHtml(ColorPicker, {
          id: `picker-${format}`,
          value: '#6B97FF',
          format,
        })
        const window = new Window()
        window.document.body.innerHTML = html
        expect(
          [...window.document.querySelectorAll('[data-color-input]')].map((input) => [
            input.getAttribute('aria-label'),
            input.getAttribute('value'),
          ]),
        ).toEqual(expected.map(([label, value]) => [label, value]))
        yield* Effect.promise(() => window.happyDOM.close())
      }
    }),
  ))
