import { expect, test } from 'bun:test'
import {
  colorChannel,
  colorChannels,
  colorFact,
  colorFromValue,
  colorPickerNumbers,
} from './color-picker-engine.js'

const numbers = colorPickerNumbers('en-US')

test('HSL edits convert in HSL space and preserve alpha', () => {
  const green = colorChannel(colorFromValue('rgba(255, 0, 0, 0.5)'), 'hSL', '120', numbers)
  expect(green).not.toBeNull()
  if (green === null) return
  expect(colorFact(green, 'hsl')).toEqual({ value: 'hsla(120, 100%, 50%, 0.5)', hex: '#00ff0080' })
  const fields = colorChannels(green, 'hsl', numbers)
  expect(fields.map(({ label, value }) => [label, value])).toEqual([
    ['Hue', '120'],
    ['Saturation', '100'],
    ['Lightness', '50'],
    ['Alpha', '50%'],
  ])
})

test('OKLCH chroma edits keep a stated hue through achromatic colors and locale decimals', () => {
  const start = colorFromValue('#6B97FF')
  const hue = colorChannel(start, 'H', '200', numbers)
  if (hue === null) throw new Error('Expected accepted hue')
  const gray = colorChannel(hue, 'C', '0', numbers)
  if (gray === null) throw new Error('Expected accepted zero chroma')
  expect(colorChannels(gray, 'oklch', numbers).find((field) => field.channel === 'H')?.value).toBe(
    '200',
  )
  const colorful = colorChannel(gray, 'C', '0,10', colorPickerNumbers('de-DE'))
  if (colorful === null) throw new Error('Expected locale decimal chroma')
  const fields = colorChannels(colorful, 'oklch', numbers)
  expect(fields.find((field) => field.channel === 'C')?.value).toBe('0.10')
  expect(fields.find((field) => field.channel === 'H')?.value).toBe('200')
  expect(colorFact(colorful, 'oklch').value).toMatch(/^oklch\(/)
})

test('new channels reject invalid numbers, clamp chroma/lightness and wrap hue', () => {
  const initial = colorFromValue('#6B97FF')
  expect(colorChannel(initial, 'C', 'not a number', numbers)).toBeNull()
  const wrapped = colorChannel(initial, 'hSL', '361', numbers)
  if (wrapped === null) throw new Error('Expected wrapped hue')
  expect(colorFact(wrapped, 'hsl').value).toMatch(/^hsl\(1,/)
  const black = colorChannel(initial, 'lSL', '-10', numbers)
  if (black === null) throw new Error('Expected clamped lightness')
  expect(colorFact(black, 'hex').hex).toBe('#000000')
})
