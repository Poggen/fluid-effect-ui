import { Schema } from 'effect'

export const ScatterPoint = Schema.StructWithRest(Schema.Struct({ date: Schema.Finite }), [
  Schema.Record(Schema.String, Schema.Finite),
])
export type ScatterPoint = typeof ScatterPoint.Type
export const ScatterSeries = Schema.Struct({
  dataKey: Schema.String,
  label: Schema.optionalKey(Schema.String),
  yAxisId: Schema.optionalKey(Schema.String),
  fill: Schema.optionalKey(Schema.String),
  stroke: Schema.optionalKey(Schema.String),
  radius: Schema.optionalKey(Schema.Finite),
  strokeWidth: Schema.optionalKey(Schema.Finite),
  ringGap: Schema.optionalKey(Schema.Finite),
  outlineWidth: Schema.optionalKey(Schema.Finite),
  outlineColor: Schema.optionalKey(Schema.String),
  animate: Schema.optionalKey(Schema.Boolean),
  enterBlur: Schema.optionalKey(Schema.Finite),
  yGradient: Schema.optionalKey(
    Schema.Union([
      Schema.Boolean,
      Schema.Struct({
        from: Schema.optionalKey(Schema.String),
        to: Schema.optionalKey(Schema.String),
      }),
    ]),
  ),
})
export type ScatterSeries = typeof ScatterSeries.Type
export const ScatterProps = Schema.Struct({
  id: Schema.String,
  ariaLabel: Schema.String,
  data: Schema.Array(ScatterPoint),
  series: Schema.Array(ScatterSeries),
  width: Schema.optionalKey(Schema.Finite),
  height: Schema.optionalKey(Schema.Finite),
  animationDuration: Schema.optionalKey(Schema.Finite),
  grid: Schema.optionalKey(Schema.Boolean),
})
export type ScatterProps = typeof ScatterProps.Type
