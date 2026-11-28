import { Schema } from 'effect'

export const CandlePoint = Schema.Struct({
  date: Schema.Finite,
  open: Schema.Finite,
  high: Schema.Finite,
  low: Schema.Finite,
  close: Schema.Finite,
})
export type CandlePoint = typeof CandlePoint.Type
export const CandlestickProps = Schema.Struct({
  id: Schema.String,
  ariaLabel: Schema.String,
  data: Schema.Array(CandlePoint),
  width: Schema.optionalKey(Schema.Finite),
  height: Schema.optionalKey(Schema.Finite),
  candleWidth: Schema.optionalKey(Schema.Finite),
  candleGap: Schema.optionalKey(Schema.Finite),
  positiveFill: Schema.optionalKey(Schema.String),
  negativeFill: Schema.optionalKey(Schema.String),
  insideStrokeWidth: Schema.optionalKey(Schema.Finite),
  animate: Schema.optionalKey(Schema.Boolean),
  animationDuration: Schema.optionalKey(Schema.Finite),
  grid: Schema.optionalKey(Schema.Boolean),
  xDomain: Schema.optionalKey(Schema.Tuple([Schema.Finite, Schema.Finite])),
  xDomainSlotCount: Schema.optionalKey(Schema.Finite),
})
export type CandlestickProps = typeof CandlestickProps.Type
