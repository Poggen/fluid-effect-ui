/* @license Derived from Fluid Functionalism 200b4534. MIT. See NOTICE. */
import { buildParsed, parseColor, rgbToHsv, clamp01, clamp255 } from './color-picker-math.js'
import { displayColorNumber } from './color-picker-number-locale.js'
import type { ColorNumberEnvironment } from './color-picker-number-locale.js'
import type { ColorPickerFormat } from './color-picker-props.js'
export type Hsva = {
  readonly h: number
  readonly s: number
  readonly v: number
  readonly a: number
}
export type ColorChannel = 'hex' | 'r' | 'g' | 'b' | 'alphaPercent'
export const CHECKER_BG = {
  backgroundImage:
    'conic-gradient(var(--checker-a) 0 25%, var(--checker-b) 0 50%, var(--checker-a) 0 75%, var(--checker-b) 0)',
  backgroundSize: '8px 8px',
}
export const HUE_BACKGROUND =
  'linear-gradient(to right, hsl(0,100%,50%), hsl(60,100%,50%), hsl(120,100%,50%), hsl(180,100%,50%), hsl(240,100%,50%), hsl(300,100%,50%), hsl(360,100%,50%))'
export const parsedColor = (hsv: Hsva) => buildParsed(hsv.h, hsv.s, hsv.v, hsv.a)
export function colorFromValue(value: string, previousHue = 0) {
  const color = parseColor(value)
  if (color === null) throw new TypeError('ColorPicker requires a numeric CSS color')
  const hsv = rgbToHsv(color.r, color.g, color.b)
  return { ...hsv, h: hsv.s === 0 ? previousHue : hsv.h, a: color.a }
}
export const colorFact = (hsv: Hsva, format: ColorPickerFormat) => {
  const parsed = parsedColor(hsv)
  return { value: parsed[format], hex: parsed.hex }
}
export function colorChannels(
  hsv: Hsva,
  format: ColorPickerFormat,
  numbers: ColorNumberEnvironment,
) {
  const parsed = parsedColor(hsv)
  const alpha = {
    channel: 'alphaPercent' as const,
    label: 'Alpha',
    value: displayColorNumber(`${Math.round(hsv.a * 100)}%`, true, numbers.display),
  }
  return format === 'hex'
    ? [
        {
          channel: 'hex' as const,
          label: 'Hex value',
          value: parsed.hex.replace(/^#/u, '').toUpperCase(),
        },
        alpha,
      ]
    : [
        {
          channel: 'r' as const,
          label: 'Red',
          value: displayColorNumber(String(parsed.r), false, numbers.display),
        },
        {
          channel: 'g' as const,
          label: 'Green',
          value: displayColorNumber(String(parsed.g), false, numbers.display),
        },
        {
          channel: 'b' as const,
          label: 'Blue',
          value: displayColorNumber(String(parsed.b), false, numbers.display),
        },
        alpha,
      ]
}
export function colorChannel(
  hsv: Hsva,
  channel: ColorChannel,
  raw: string,
  numbers: ColorNumberEnvironment,
) {
  if (channel === 'hex') {
    const parsed = parseColor(raw)
    return parsed === null ? null : colorFromValue(raw, hsv.h)
  }
  const numeric = numbers.parse(raw, channel === 'alphaPercent')
  if (numeric === null) return null
  const value = numbers.round(numeric, 0)
  if (channel === 'alphaPercent') return { ...hsv, a: clamp01(value / 100) }
  const parsed = parsedColor(hsv)
  const rgb = { r: parsed.r, g: parsed.g, b: parsed.b, [channel]: clamp255(value) }
  const next = rgbToHsv(rgb.r, rgb.g, rgb.b)
  return { ...next, h: next.s === 0 ? hsv.h : next.h, a: hsv.a }
}

const numberEnvironments = new Map<string, ColorNumberEnvironment>()
export function colorPickerNumbers(locale = 'en-US') {
  const cached = numberEnvironments.get(locale)
  if (cached !== undefined) return cached
  const environment = createColorNumberEnvironment(locale)
  if (numberEnvironments.size >= 8) {
    const oldest = numberEnvironments.keys().next().value
    if (oldest !== undefined) numberEnvironments.delete(oldest)
  }
  numberEnvironments.set(locale, environment)
  return environment
}
import { createColorNumberEnvironment } from './color-picker-number-locale.js'
