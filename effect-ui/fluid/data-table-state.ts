/* @license Derived from Fluid Functionalism f8014098. MIT. See NOTICE. */
import { UiSchema } from '@effect/ui'
import { Schema } from 'effect'

export const DataTableValue = Schema.Union([
  Schema.String,
  Schema.Finite,
  Schema.Boolean,
  Schema.Null,
  Schema.Array(Schema.String),
])
export const DataTableRow = Schema.Struct({
  id: Schema.String,
  values: Schema.Record(Schema.String, DataTableValue),
})
export const DataTableColumn = Schema.Struct({
  id: Schema.String,
  header: Schema.String,
  width: Schema.optionalKey(Schema.Finite),
  sortable: Schema.optionalKey(Schema.Boolean),
  filter: Schema.optionalKey(
    Schema.Union([Schema.Literals(['text', 'number', 'date', 'options']), Schema.Boolean]),
  ),
  options: Schema.optionalKey(
    Schema.Array(Schema.Struct({ value: Schema.String, label: Schema.String })),
  ),
  pin: Schema.optionalKey(Schema.Literals(['left', 'right'])),
})
export const TextOperator = Schema.Literals([
  'is',
  'is not',
  'contains',
  'does not contain',
  'starts with',
  'ends with',
  'is empty',
  'is not empty',
])
export const DataTableFilterValue = Schema.Union([
  Schema.Struct({ kind: Schema.Literal('text'), query: Schema.String, op: TextOperator }),
  Schema.Struct({
    kind: Schema.Literal('number'),
    min: Schema.optionalKey(Schema.Finite),
    max: Schema.optionalKey(Schema.Finite),
  }),
  Schema.Struct({
    kind: Schema.Literal('date'),
    op: Schema.Literals(['between', 'before', 'after']),
    from: Schema.String,
    to: Schema.String,
  }),
  Schema.Struct({
    kind: Schema.Literal('options'),
    values: Schema.Array(Schema.String),
    op: Schema.Literals(['is', 'is not']),
  }),
])
export const Filters = Schema.Array(
  Schema.Struct({ id: Schema.String, value: DataTableFilterValue }),
)
export const Sorting = Schema.Array(Schema.Struct({ id: Schema.String, desc: Schema.Boolean }))
export const DataTableProps = Schema.Struct({
  id: Schema.String,
  label: Schema.String,
  rows: Schema.Array(DataTableRow),
  columns: Schema.Array(DataTableColumn),
  filters: Schema.optionalKey(Filters),
  sorting: Schema.optionalKey(Sorting),
  selectedIds: Schema.optionalKey(Schema.Array(Schema.String)),
  search: Schema.optionalKey(Schema.String),
  selectable: Schema.optionalKey(Schema.Boolean),
  disabled: Schema.optionalKey(Schema.Boolean),
  loading: Schema.optionalKey(Schema.Boolean),
  empty: Schema.optionalKey(Schema.Boolean),
  pageSize: Schema.optionalKey(Schema.Int.check(Schema.isGreaterThan(0))),
  pageIndex: Schema.optionalKey(Schema.Natural),
  rowActions: Schema.optionalKey(
    Schema.Array(Schema.Struct({ value: Schema.String, label: Schema.String })),
  ),
  size: Schema.optionalKey(Schema.Literals(['default', 'compact'])),
  shape: Schema.optionalKey(Schema.Literals(['rounded', 'pill', 'sharp'])),
  reducedMotion: Schema.optionalKey(Schema.Literals(['user', 'always', 'never'])),
  className: Schema.optionalKey(Schema.String),
})
export interface DataTableProps extends Schema.Schema.Type<typeof DataTableProps> {}
export type DataTableRow = typeof DataTableRow.Type
export type DataTableColumn = typeof DataTableColumn.Type
export type DataTableFilterValue = typeof DataTableFilterValue.Type
export const DataTableEvents = UiSchema.TaggedEnum({
  FiltersRequested: { filters: Filters },
  SortingRequested: { sorting: Sorting },
  SelectionRequested: { selectedIds: Schema.Array(Schema.String) },
  SearchRequested: { search: Schema.String },
  PageRequested: { pageIndex: Schema.Natural },
  RowActionRequested: { rowId: Schema.String, action: Schema.String },
})
export const Message = UiSchema.TaggedEnum({
  FilterOpen: { id: Schema.NullOr(Schema.String) },
  FilterAdded: { id: Schema.String },
  FilterChanged: { id: Schema.String, value: Schema.NullOr(DataTableFilterValue) },
  FiltersToggled: {},
  ColumnOpen: { id: Schema.NullOr(Schema.String) },
  Sorted: { id: Schema.String, direction: Schema.NullOr(Schema.Literals(['asc', 'desc'])) },
  Selected: { id: Schema.String, checked: Schema.Boolean },
  SelectedPage: { checked: Schema.Boolean },
  Searched: { search: Schema.String },
  Paged: { pageIndex: Schema.Natural },
  ContextOpened: { triggerId: Schema.NullOr(Schema.String) },
  ContextClosed: {},
  ActionPicked: { action: Schema.String },
  Hovered: { id: Schema.NullOr(Schema.String) },
})
export type Message = typeof Message.Type
export const Model = Schema.Struct({
  filterOpen: Schema.NullOr(Schema.String),
  columnOpen: Schema.NullOr(Schema.String),
  contextRow: Schema.NullOr(Schema.String),
  activeRow: Schema.NullOr(Schema.String),
  filtersHidden: Schema.Boolean,
})
export type Model = typeof Model.Type
export function text(value: typeof DataTableValue.Type | undefined) {
  return value == null ? '' : Array.isArray(value) ? value.join(' ') : String(value)
}
export const initialFilter: (column: DataTableColumn) => DataTableFilterValue = (column) => {
  switch (column.filter) {
    case 'number':
      return { kind: 'number' }
    case 'date':
      return { kind: 'date', op: 'between', from: '', to: '' }
    case 'options':
      return { kind: 'options', values: [], op: 'is' }
    default:
      return { kind: 'text', op: 'contains', query: '' }
  }
}
function matches(value: typeof DataTableValue.Type | undefined, filter: DataTableFilterValue) {
  const content = text(value).toLowerCase()
  switch (filter.kind) {
    case 'text': {
      const query = filter.query.toLowerCase()
      switch (filter.op) {
        case 'is':
          return content === query
        case 'is not':
          return content !== query
        case 'contains':
          return content.includes(query)
        case 'does not contain':
          return !content.includes(query)
        case 'starts with':
          return content.startsWith(query)
        case 'ends with':
          return content.endsWith(query)
        case 'is empty':
          return content.length === 0
        case 'is not empty':
          return content.length > 0
      }
    }
    case 'number': {
      if (value === null || value === undefined || value === '')
        return filter.min === undefined && filter.max === undefined
      const number = Number(value)
      return (
        Number.isFinite(number) &&
        (filter.min === undefined || number >= filter.min) &&
        (filter.max === undefined || number <= filter.max)
      )
    }
    case 'date': {
      const day = text(value).slice(0, 10)
      if (!day) return !filter.from && !filter.to
      if (filter.op === 'before') return !filter.to || day < filter.to
      if (filter.op === 'after') return !filter.from || day > filter.from
      return (!filter.from || day >= filter.from) && (!filter.to || day <= filter.to)
    }
    case 'options': {
      const values = Array.isArray(value) ? value : [text(value)]
      const found = filter.values.some((item) => values.includes(item))
      return filter.values.length === 0 || (filter.op === 'is' ? found : !found)
    }
  }
}
export function matchingRows(props: DataTableProps) {
  if (props.empty) return []
  const query = (props.search ?? '').trim().toLowerCase()
  return props.rows
    .filter(
      (row) =>
        (!query ||
          props.columns.some((column) =>
            text(row.values[column.id]).toLowerCase().includes(query),
          )) &&
        (props.filters ?? []).every((filter) => matches(row.values[filter.id], filter.value)),
    )
    .toSorted((a, b) => {
      for (const sort of props.sorting ?? []) {
        const av = a.values[sort.id],
          bv = b.values[sort.id]
        const order =
          typeof av === 'number' && typeof bv === 'number'
            ? av - bv
            : text(av).localeCompare(text(bv), undefined, { numeric: true })
        if (order) return sort.desc ? -order : order
      }
      return 0
    })
}
export function pageRows(props: DataTableProps) {
  const rows = matchingRows(props)
  if (!props.pageSize) return rows
  const index = Math.min(
    props.pageIndex ?? 0,
    Math.max(0, Math.ceil(rows.length / props.pageSize) - 1),
  )
  return rows.slice(index * props.pageSize, (index + 1) * props.pageSize)
}
