import { Schema } from 'effect'

const TooltipAnchor = Schema.Struct({ x: Schema.Finite, y: Schema.Finite })

export const State = Schema.Struct({
  id: Schema.String,
  revision: Schema.Int,
  epoch: Schema.Int,
  mounted: Schema.Boolean,
  entered: Schema.Boolean,
  width: Schema.Finite,
  height: Schema.Finite,
  focusedKind: Schema.Literals(['node', 'link', 'none']),
  focusedIndex: Schema.NullOr(Schema.Int),
  focusRevision: Schema.Int,
  hoveredNodeIndex: Schema.NullOr(Schema.Int),
  hoveredLinkIndex: Schema.NullOr(Schema.Int),
  nodeControlled: Schema.Boolean,
  tooltipKind: Schema.Literals(['node', 'link', 'none']),
  tooltipIndex: Schema.NullOr(Schema.Int),
  tooltipRevision: Schema.Int,
  tooltipAnchor: Schema.NullOr(TooltipAnchor),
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
  ObservedFocus: {
    kind: Schema.Literals(['node', 'link', 'none']),
    index: Schema.NullOr(Schema.Int),
    nodeControlled: Schema.optional(Schema.Boolean),
  },
  ObservedSize: { width: Schema.Finite, height: Schema.Finite },
  ObservedEntered: {},
  ObservedReplay: {},
  ObservedNodeControl: { controlled: Schema.Boolean },
  ObservedNodeHoverRequest: { index: Schema.NullOr(Schema.Int) },
})
