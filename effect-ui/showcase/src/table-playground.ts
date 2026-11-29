import { Schema } from 'effect'
import { makePlaygroundPreset } from './playground-presets'
import { dataTableFixtures } from './table-demo-data'

export const TablePlaygroundFlag = Schema.Literals([
  'selectable',
  'resizable',
  'reorderRows',
  'reorderColumns',
  'columnVisibility',
  'editable',
  'expandable',
  'showRowActions',
  'showTitle',
  'showFilters',
  'showSearch',
])
export const tablePlaygroundLabels = {
  selectable: 'Select rows',
  resizable: 'Resize columns',
  reorderRows: 'Reorder rows',
  reorderColumns: 'Reorder columns',
  columnVisibility: 'Choose visible columns',
  editable: 'Edit cells',
  expandable: 'Show sub-rows',
  showRowActions: 'Row actions',
  showTitle: 'Title',
  showFilters: 'Filters',
  showSearch: 'Search',
} as const
export const TablePlaygroundControls = Schema.Struct({
  selectable: Schema.Boolean,
  resizable: Schema.Boolean,
  reorderRows: Schema.Boolean,
  reorderColumns: Schema.Boolean,
  columnVisibility: Schema.Boolean,
  editable: Schema.Boolean,
  expandable: Schema.Boolean,
  showRowActions: Schema.Boolean,
  showTitle: Schema.optionalKey(Schema.Boolean),
  showFilters: Schema.optionalKey(Schema.Boolean),
  showSearch: Schema.optionalKey(Schema.Boolean),
})
export const tablePlaygroundGroups = [
  { label: 'Top bar', flags: ['showTitle', 'showFilters', 'columnVisibility', 'showSearch'] },
  { label: 'Columns', flags: ['resizable', 'reorderColumns'] },
  {
    label: 'Rows',
    flags: ['selectable', 'reorderRows', 'editable', 'expandable', 'showRowActions'],
  },
] as const satisfies readonly {
  label: string
  flags: readonly (typeof TablePlaygroundFlag.Type)[]
}[]

export const tablePlaygroundDefaults = {
  selectable: true,
  resizable: true,
  reorderRows: false,
  reorderColumns: true,
  columnVisibility: true,
  editable: false,
  expandable: false,
  showRowActions: true,
  showTitle: true,
  showFilters: true,
  showSearch: true,
} satisfies typeof TablePlaygroundControls.Type
export const tablePlaygroundConfig = (model: Required<typeof TablePlaygroundControls.Type>) =>
  TablePlaygroundControls.make({
    selectable: model.selectable,
    resizable: model.resizable,
    reorderRows: model.reorderRows,
    reorderColumns: model.reorderColumns,
    columnVisibility: model.columnVisibility,
    editable: model.editable,
    expandable: model.expandable,
    showRowActions: model.showRowActions,
    showTitle: model.showTitle,
    showFilters: model.showFilters,
    showSearch: model.showSearch,
  })

export const tablePlaygroundPreset = makePlaygroundPreset({
  family: 'data-table',
  schema: TablePlaygroundControls,
  defaults: tablePlaygroundDefaults,
  source: (config, appearance) => {
    const fixture = dataTableFixtures.playground
    const { expandable, showRowActions, ...tableOptions } = {
      ...tablePlaygroundDefaults,
      ...config,
    }
    const props = {
      id: 'components',
      label: 'Components',
      toolbar: 'icons',
      searchColumn: 'name',
      searchPlaceholder: 'Search components…',
      ...tableOptions,
      size: appearance.size,
      shape: appearance.shape,
      pageSize: 10,
      pageSizes: [5, 10, 20],
      ...(showRowActions ? { rowActions: [{ value: 'delete', label: 'Delete' }] } : {}),
    }
    return `import { Html } from '@effect/ui/html'
import { DataTable, DataTableEvents, TableRows, TableColumns, Filters, Sorting } from '@effect-ui-visuals/fluid/data-table'
import { Schema } from 'effect'

// Two sample component rows. Supply your own stable row IDs and data.
const initialRows: typeof TableRows.Type = ${JSON.stringify(fixture.rows.filter((row) => expandable || !row.parentId).slice(0, 2), null, 2)}
const initialColumns: typeof TableColumns.Type = ${JSON.stringify(fixture.columns, null, 2)}
const State = Schema.Struct({ rows: TableRows, columns: TableColumns,
  filters: Filters, sorting: Sorting, search: Schema.String,
  selectedIds: Schema.Array(Schema.String), expandedIds: Schema.Array(Schema.String),
  pageIndex: Schema.Natural, pageSize: Schema.Int, past: Schema.Array(TableRows), future: Schema.Array(TableRows) })
type State = typeof State.Type
const edited = (state: State, rows: typeof TableRows.Type) => ({
  rows, past: [...state.past, state.rows], future: [],
})
export const Components = Html.component({ name: 'Components', model: State, message: DataTableEvents }).make({
  init: () => ({ rows: initialRows, columns: initialColumns, filters: [], sorting: [],
    search: '', selectedIds: [], expandedIds: [], pageIndex: 0, pageSize: 10, past: [], future: [] }),
  update: {
    FiltersRequested: ($, { filters }) => $.evolve({ filters, pageIndex: 0 }),
    SortingRequested: ($, { sorting }) => $.evolve({ sorting }),
    SelectionRequested: ($, { selectedIds }) => $.evolve({ selectedIds }),
    SearchRequested: ($, { search }) => $.evolve({ search, pageIndex: 0 }),
    PageRequested: ($, { pageIndex }) => $.evolve({ pageIndex }),
    PageSizeRequested: ($, { pageIndex, pageSize }) => $.evolve({ pageIndex, pageSize }),
    ColumnsRequested: ($, { columns }) => $.evolve({ columns }),
    RowsRequested: ($, { rows }) => $.evolve(edited($.model, rows)),
    ExpandedRequested: ($, { expandedIds }) => $.evolve({ expandedIds }),
    CellEditRequested: ($, { rowId, columnId, value }) => $.evolve(edited($.model,
      $.model.rows.map(row => row.id === rowId ? { ...row, values: { ...row.values, [columnId]: value } } : row))),
    RowActionRequested: ($, { rowId, action }) => action === 'delete'
      ? $.evolve(edited($.model, $.model.rows.filter(row => row.id !== rowId && row.parentId !== rowId))) : $.model,
    UndoRequested: ($) => { const rows = $.model.past.at(-1); return rows
      ? $.evolve({ rows, past: $.model.past.slice(0, -1), future: [$.model.rows, ...$.model.future] }) : $.model },
    RedoRequested: ($) => { const rows = $.model.future[0]; return rows
      ? $.evolve({ rows, past: [...$.model.past, $.model.rows], future: $.model.future.slice(1) }) : $.model },
    BatchActionRequested: ($) => $.model,
  },
  view: (h, state) => DataTable(h, { key: 'table', props: {
    ...${JSON.stringify(props, null, 2)}, ...state,
  }, onEmit: event => event }),
})`
  },
})
