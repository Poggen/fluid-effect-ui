import { expect, test } from 'bun:test'
import { UiSchema } from '@effect/ui'
import { Html, HtmlServer } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { Window } from 'happy-dom'
import { Slider } from './slider.js'
import { sliderEditedValue } from './slider-value.js'

const Position = Schema.Literals(['left', 'right', 'top', 'bottom', 'tooltip'])
const Message = UiSchema.TaggedEnum({ Moved: {} })
const Specimen = Html.component({
  name: 'SliderValueDisplayContract',
  props: Schema.Struct({ position: Position }),
  model: Schema.Void,
  message: Message,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) =>
    Slider(h, {
      key: 'volume',
      label: 'Volume',
      name: 'volume',
      value: 40,
      valuePosition: h.props.position,
      formatValue: (value) => `${value}%`,
      onMoved: () => Message.Moved(),
    }),
})

test('value display positions retain the real named form input and formatted accessible value', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      for (const position of Position.literals) {
        const { html } = yield* HtmlServer.renderToHtml(Specimen, { position })
        const window = new Window()
        window.document.body.innerHTML = html
        const ranges = window.document.querySelectorAll('input[type=range]')
        expect(ranges).toHaveLength(1)
        expect(ranges[0]?.getAttribute('name')).toBe('volume')
        expect(ranges[0]?.getAttribute('aria-label')).toBe('Volume')
        expect(ranges[0]?.getAttribute('aria-valuetext')).toBe('40%')
        expect(
          window.document.querySelectorAll('button[aria-label="Edit slider value"]'),
        ).toHaveLength(position === 'tooltip' ? 0 : 1)
        expect(window.document.querySelector('input[type=number]')).toBeNull()
        yield* Effect.promise(() => window.happyDOM.close())
      }
    }),
  ))

test('finished numeric edits cancel invalid drafts, clamp and snap on the native range grid', () => {
  expect(sliderEditedValue('', 0, 100, 1)).toBeNull()
  expect(sliderEditedValue('-', 0, 100, 1)).toBeNull()
  expect(sliderEditedValue('Infinity', 0, 100, 1)).toBeNull()
  expect(sliderEditedValue('47', 0, 100, 5)).toBe(45)
  expect(sliderEditedValue('150', 0, 100, 5)).toBe(100)
  expect(sliderEditedValue('-40', 0, 100, 5)).toBe(0)
  expect(sliderEditedValue('0.26', 0.1, 0.9, 0.1)).toBe(0.3)
  expect(sliderEditedValue('99', 0, 99, 20)).toBe(80)
})
