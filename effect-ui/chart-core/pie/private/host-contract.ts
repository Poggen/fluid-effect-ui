export interface PolarHost<Row> {
  readonly acceptLayout?: (size: number, ready: boolean) => void
  readonly update: (data: ReadonlyArray<Row>, focused: number | null) => void
  readonly destroy: () => void
}
