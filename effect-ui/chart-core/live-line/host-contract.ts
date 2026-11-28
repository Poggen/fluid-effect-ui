import type { LiveState } from './state'
import type { LiveCursor } from './options'

export interface LiveHost<Row> {
  readonly update: (
    data: ReadonlyArray<Row>,
    focus: number | null,
    state: LiveState,
    cursor: LiveCursor | null,
    needsClock: boolean,
  ) => void
  readonly destroy: () => void
}
