import { Schema } from 'effect'

export const State = Schema.Struct({
  id: Schema.String,
  revision: Schema.Int,
  epoch: Schema.Int,
  mounted: Schema.Boolean,
  entered: Schema.Boolean,
  width: Schema.Finite,
  height: Schema.Finite,
  hoveredIndex: Schema.NullOr(Schema.Int),
  hoverRevision: Schema.Int,
  scale: Schema.Finite,
  translateX: Schema.Finite,
  translateY: Schema.Finite,
  dragging: Schema.Boolean,
})

export type State = typeof State.Type

export const InitialZoom = Schema.Struct({
  scale: Schema.Finite,
  translateX: Schema.Finite,
  translateY: Schema.Finite,
})

export interface Inputs {
  readonly configure: (host: Host) => void
}

export interface Host {
  readonly update: (state: State, inputs: Inputs) => void
  readonly destroy: () => void
}

export type Observation = typeof Observation.Type

export const Observation = Schema.TaggedUnion({
  ObservedHover: { index: Schema.NullOr(Schema.Int) },
  ObservedTransform: {
    scale: Schema.Finite,
    x: Schema.Finite,
    y: Schema.Finite,
    dragging: Schema.Boolean,
  },
  ObservedSize: { width: Schema.Finite, height: Schema.Finite },
  ObservedEntered: {},
  ObservedReplay: {},
})
