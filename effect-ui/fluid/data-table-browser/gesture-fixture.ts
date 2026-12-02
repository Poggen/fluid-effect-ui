import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { DataTable, TableColumns, TableRows } from '../data-table.js'

const Message = UiSchema.TaggedEnum({
  Columns: { columns: TableColumns },
  Rows: { rows: TableRows },
  Selection: { ids: Schema.Array(Schema.String) },
  Toggle: {},
  Reject: {},
})
export const GestureLifetime = Html.component({
  name: 'DataTableGestureLifetime',
  props: Schema.Struct({}),
  message: Message,
  model: Schema.Struct({
    mounted: Schema.Boolean,
    reject: Schema.Boolean,
    columns: TableColumns,
    rows: TableRows,
    selectedIds: Schema.Array(Schema.String),
    columnRequests: Schema.Natural,
    rowRequests: Schema.Natural,
  }),
}).make({
  init: () => ({
    mounted: true,
    reject: false,
    columnRequests: 0,
    rowRequests: 0,
    selectedIds: [],
    columns: [
      { id: 'id', header: 'ID', width: 140, pin: 'left', sortable: false },
      { id: 'name', header: 'Name', width: 280, sortable: false },
      { id: 'status', header: 'Status', width: 120, pin: 'right', sortable: false },
    ],
    rows: Array.from({ length: 200 }, (_, index) => ({
      id: String(index + 1),
      values: { id: 'ROW-' + (index + 1), name: 'Entry ' + (index + 1), status: 'Active' },
    })),
  }),
  update: {
    Columns: ($, { columns }) =>
      $.evolve({
        columnRequests: $.model.columnRequests + 1,
        columns: $.model.reject ? $.model.columns : columns,
      }),
    Rows: ($, { rows }) =>
      $.evolve({
        rowRequests: $.model.rowRequests + 1,
        rows: $.model.reject ? $.model.rows : rows,
      }),
    Selection: ($, { ids }) =>
      $.evolve({ selectedIds: $.model.reject ? $.model.selectedIds : ids }),
    Toggle: ($) => $.evolve({ mounted: !$.model.mounted }),
    Reject: ($) => $.evolve({ reject: !$.model.reject }),
  },
  view: (h, model) =>
    h.main.class('mx-auto max-w-3xl p-4').children(
      h.h1.children('Gesture lifetime'),
      h.button.attr('type', 'button').on('click', Message.Toggle()).children('Toggle table'),
      h.button
        .attr('type', 'button')
        .on('click', Message.Reject())
        .children(model.reject ? 'Accept requests' : 'Reject requests'),
      h.output
        .id('requests')
        .children(JSON.stringify({ columns: model.columnRequests, rows: model.rowRequests })),
      model.mounted &&
        DataTable(h, {
          key: 'lifetime',
          props: {
            id: 'lifetime',
            label: 'Lifetime',
            rows: model.rows,
            columns: model.columns,
            selectedIds: model.selectedIds,
            size: 'compact',
            selectable: true,
            reorderRows: true,
            reorderColumns: true,
            resizable: true,
            showSearch: false,
            showFilters: false,
            showFooter: false,
          },
          onEmit: {
            ColumnsRequested: ({ columns }) => Message.Columns({ columns }),
            RowsRequested: ({ rows }) => Message.Rows({ rows }),
            SelectionRequested: ({ selectedIds }) => Message.Selection({ ids: selectedIds }),
          },
        }),
    ),
})
