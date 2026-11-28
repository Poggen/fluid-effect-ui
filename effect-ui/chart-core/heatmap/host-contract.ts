export interface HeatmapHostContract<Row> {
  readonly update: (
    data: ReadonlyArray<Row>,
    focused: number | null,
    level: number | null,
    entered: boolean,
  ) => void
  readonly destroy: () => void
}
