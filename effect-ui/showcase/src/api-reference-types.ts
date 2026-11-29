export type ApiRow = readonly [
  name: string,
  type: string,
  defaultValue: string,
  description: string,
]

export interface ApiSurface {
  readonly name: string
  readonly source: string
  readonly rows: readonly ApiRow[]
}

export interface ApiCatalog {
  readonly surfaces: Readonly<Record<string, ApiSurface>>
  readonly pages: Readonly<
    Record<string, readonly { readonly surface: string; readonly highlight?: string }[]>
  >
}
