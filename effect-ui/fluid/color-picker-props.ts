import { UiSchema } from '@effect/ui'
import { Schema } from 'effect'
import { parseColor } from './color-picker-math.js'

export const ColorPickerFormat = Schema.Literals(['hex', 'rgb'])
export type ColorPickerFormat = typeof ColorPickerFormat.Type
export const ColorPickerProps = Schema.Struct({
  id: Schema.String,
  value: Schema.String.check(Schema.makeFilter((value) => parseColor(value) !== null)),
  format: Schema.optionalKey(ColorPickerFormat),
  disabled: Schema.optionalKey(Schema.Boolean),
  label: Schema.optionalKey(Schema.String),
  shape: Schema.optionalKey(Schema.Literals(['rounded', 'pill', 'sharp'])),
  size: Schema.optionalKey(Schema.Literals(['default', 'compact'])),
  className: Schema.optionalKey(Schema.String),
  locale: Schema.optionalKey(Schema.String),
  reducedMotion: Schema.optionalKey(Schema.Literals(['user', 'always', 'never'])),
})
export type ColorPickerProps = typeof ColorPickerProps.Type
const Value = { value: Schema.String, hex: Schema.String }
export const ColorPickerFact = UiSchema.TaggedEnum({
  SelectFormat: { format: ColorPickerFormat },
  OpenFormat: {},
  CloseFormat: {},
  Changed: Value,
  Committed: Value,
  FormatRequested: { format: ColorPickerFormat, ...Value },
})
export type ColorPickerFact = typeof ColorPickerFact.Type
export const ColorPickerEvents = UiSchema.TaggedEnum({
  ChangeRequested: Value,
  Committed: Value,
  FormatChangeRequested: { format: ColorPickerFormat },
})
