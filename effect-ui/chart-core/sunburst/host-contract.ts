import { Schema } from 'effect'

export const State = Schema.Struct({
  id: Schema.String,
  revision: Schema.Int,
  epoch: Schema.Int,
  mounted: Schema.Boolean,
  entered: Schema.Boolean,
  width: Schema.Finite,
  height: Schema.Finite,
  focusId: Schema.NullOr(Schema.String),
  hoveredIndex: Schema.NullOr(Schema.Int),
})

export type State = typeof State.Type

export interface Inputs {
  readonly configure: (host: Host) => void
}

export interface Host {
  readonly update: (state: State, inputs: Inputs) => void
  readonly destroy: () => void
}

export type Observation = typeof Observation.Type

export const Observation = Schema.TaggedUnion({
  ObservedControlledFocus: { id: Schema.String },
  ObservedControlledHover: { index: Schema.NullOr(Schema.Int) },
  ObservedFocus: { id: Schema.NullOr(Schema.String) },
  ObservedHover: { index: Schema.NullOr(Schema.Int) },
  ObservedSize: { width: Schema.Finite, height: Schema.Finite },
  ObservedEntered: {},
  ObservedReplay: {},
})
