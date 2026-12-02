import { GestureLifetime } from './gesture-fixture.js'
import { Route, UiSchema } from '@effect/ui'
import { BrowserHost, BrowserRouter, Html } from '@effect/ui/html'
import { Effect, Layer, Schema } from 'effect'
import { DataTable, Filters, Sorting } from '../data-table.js'
import { createInputCopyLayer } from '../input-copy.js'
import { DataTableDemos } from '../../showcase/src/table-demos.js'
import { defaults } from '../../showcase/src/preferences.js'
import './styles.css'
const Message = UiSchema.TaggedEnum({
  Filters: { filters: Filters },
  Sorting: { sorting: Sorting },
  Selection: { ids: Schema.Array(Schema.String) },
  Search: { search: Schema.String },
  Page: { index: Schema.Natural },
  Action: { row: Schema.String, action: Schema.String },
  Mode: { mode: Schema.Literals(['default', 'loading', 'empty', 'disabled']) },
  Reject: {},
  Mount: {},
})
const columns = [
  { id: 'id', header: 'Invoice', width: 180, pin: 'left', filter: 'text' },
  { id: 'status', header: 'Status', width: 180, filter: 'options' },
  { id: 'amount', header: 'Amount', width: 190, filter: 'number' },
  { id: 'due', header: 'Due', width: 190, filter: 'date' },
  { id: 'note', header: 'Note', width: 280, filter: false },
  { id: 'owner', header: 'Owner', width: 180, pin: 'right' },
] satisfies (typeof import('../data-table.js').DataTableProps.Type)['columns']
const readOnlyColumns = [
  { id: 'id', header: 'Invoice', width: 180 },
  { id: 'status', header: 'Status', width: 180 },
]
const rows = [
  {
    id: 'inv-1',
    values: {
      id: 'INV-001',
      status: 'Open',
      amount: 700,
      due: '2026-12-10',
      note: 'Shared scrolling row',
      owner: 'Ada',
    },
  },
  {
    id: 'inv-2',
    values: {
      id: 'INV-002',
      status: 'Paid',
      amount: 1200,
      due: '2026-12-11',
      note: 'Stable pinned cells',
      owner: 'Grace',
    },
  },
  {
    id: 'inv-3',
    values: {
      id: 'INV-003',
      status: 'Open',
      amount: 250,
      due: '2026-12-12',
      note: 'Third invoice',
      owner: 'Lin',
    },
  },
]
const App = Html.component({
  name: 'DataTableBrowser',
  props: Schema.Struct({ readOnly: Schema.Boolean }),
  message: Message,
  model: Schema.Struct({
    filters: Filters,
    sorting: Sorting,
    selectedIds: Schema.Array(Schema.String),
    search: Schema.String,
    pageIndex: Schema.Natural,
    action: Schema.String,
    reject: Schema.Boolean,
    mounted: Schema.Boolean,
    mode: Schema.Literals(['default', 'loading', 'empty', 'disabled']),
  }),
}).make({
  init: () => ({
    filters: [{ id: 'amount', value: { kind: 'number' } }],
    sorting: [],
    selectedIds: [],
    search: '',
    pageIndex: 0,
    action: '',
    reject: false,
    mounted: true,
    mode: 'default',
  }),
  update: {
    Filters: ($, { filters }) => ($.model.reject ? $.model : $.evolve({ filters, pageIndex: 0 })),
    Sorting: ($, { sorting }) => ($.model.reject ? $.model : $.evolve({ sorting })),
    Selection: ($, { ids }) => ($.model.reject ? $.model : $.evolve({ selectedIds: ids })),
    Search: ($, { search }) => ($.model.reject ? $.model : $.evolve({ search, pageIndex: 0 })),
    Page: ($, { index }) => $.evolve({ pageIndex: index }),
    Action: ($, { row, action }) => $.evolve({ action: `${row}:${action}` }),
    Reject: ($) => $.evolve({ reject: !$.model.reject }),
    Mount: ($) => $.evolve({ mounted: !$.model.mounted }),
    Mode: ($, { mode }) => $.evolve({ mode }),
  },
  view: (h, m) =>
    h.main.class('mx-auto max-w-3xl p-8 flex flex-col gap-5').children(
      h.h1.children('Invoices'),
      h.div.class('flex gap-2').children(
        ['default', 'loading', 'empty', 'disabled'].map((mode) =>
          h.button
            .attrs({ type: 'button' })
            .class('border p-2')
            .on(
              'click',
              Message.Mode({
                mode:
                  mode === 'loading' || mode === 'empty' || mode === 'disabled' ? mode : 'default',
              }),
            )
            .children(mode),
        ),
        h.button
          .attr('type', 'button')
          .on('click', Message.Reject())
          .children(m.reject ? 'Accept requests' : 'Reject requests'),
        h.button
          .id('mount-toggle')
          .attr('type', 'button')
          .on('click', Message.Mount())
          .children('Toggle table'),
      ),
      m.mounted &&
        DataTable(h, {
          key: 'invoices',
          props: {
            id: 'invoices',
            label: 'Invoices',
            rows,
            columns: h.props.readOnly ? readOnlyColumns : columns,
            filters: m.filters,
            sorting: m.sorting,
            selectedIds: m.selectedIds,
            search: m.search,
            selectable: !h.props.readOnly,
            size: h.props.readOnly ? 'compact' : 'default',
            pageSize: 2,
            pageIndex: m.pageIndex,
            rowActions: [
              { value: 'open', label: 'Open invoice' },
              { value: 'delete', label: 'Delete invoice' },
            ],
            loading: m.mode === 'loading',
            empty: m.mode === 'empty',
            disabled: m.mode === 'disabled',
          },
          onEmit: {
            FiltersRequested: ({ filters }) => Message.Filters({ filters }),
            SortingRequested: ({ sorting }) => Message.Sorting({ sorting }),
            SelectionRequested: ({ selectedIds }) => Message.Selection({ ids: selectedIds }),
            SearchRequested: ({ search }) => Message.Search({ search }),
            PageRequested: ({ pageIndex }) => Message.Page({ index: pageIndex }),
            RowActionRequested: ({ rowId, action }) => Message.Action({ row: rowId, action }),
          },
        }),
      h.output.id('result').children(JSON.stringify(m)),
    ),
})
const Advanced = Html.component({
  name: 'DataTableCapabilities',
  props: Schema.Struct({ variant: Schema.String }),
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) =>
    h.main
      .class('mx-auto w-full min-w-0 max-w-[680px] px-6 py-6')
      .children(DataTableDemos(h, { props: { appearance: defaults, variant: h.props.variant } })),
})

const FixtureRoutes = Route.union({
  Index: Route.make('/', {
    search: {
      variant: Schema.optionalKey(Schema.String),
      preset: Schema.optionalKey(Schema.String),
    },
  }),
})

const target = document.querySelector('#app')
if (!target) throw new Error('Missing root')
Effect.gen(function* () {
  const variant = new URL(location.href).searchParams.get('variant')
  if (variant === 'gesture-lifetime') yield* BrowserHost.mountEffect(GestureLifetime, {}, target)
  else if (variant && variant !== 'read-only')
    yield* BrowserHost.mountEffect(Advanced, { variant }, target)
  else yield* BrowserHost.mountEffect(App, { readOnly: variant === 'read-only' }, target)
  target.setAttribute('data-ready', '')
  return yield* Effect.never
}).pipe(
  Effect.provide(
    Layer.merge(
      createInputCopyLayer(document, navigator),
      BrowserRouter.layer({ routes: FixtureRoutes }),
    ),
  ),
  Effect.scoped,
  Effect.runFork,
)
