import { Command, Mount, UiSchema, type Router, type View } from '@effect/ui'
import { Html } from '@effect/ui/html'
import {
  DataTable,
  DataTableValue,
  Filters,
  Sorting,
  TableColumns,
  TableRows,
} from '@effect-ui-visuals/fluid/data-table'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Dropdown } from '@effect-ui-visuals/fluid/dropdown'
import { InputCopyWrite } from '@effect-ui-visuals/fluid/input-copy'
import { Switch } from '@effect-ui-visuals/fluid/switch'
import { Schema, type Scope } from 'effect'
import { Appearance } from './preferences'
import { dataTableFixtures, keyboardGroupsExpanded, type DataTableVariant } from './table-demo-data'
import { PlayTableSpecimen, tableDemoCursor } from './table-demo-playback'
import {
  everyone,
  initialViews,
  SavedView,
  savedViewControls,
  viewKey,
  type ViewState,
} from './table-saved-views'
import '@effect-ui-visuals/fluid/data-table.css'
import {
  TablePlaygroundControls,
  TablePlaygroundFlag as Flag,
  tablePlaygroundLabels as flagLabels,
  tablePlaygroundConfig,
  tablePlaygroundPreset,
  tablePlaygroundDefaults as defaults,
  tablePlaygroundGroups,
} from './table-playground'

const Message = UiSchema.TaggedEnum({
  Restored: { config: TablePlaygroundControls },
  Filtered: { filters: Filters },
  Sorted: { sorting: Sorting },
  Selected: { selectedIds: Schema.Array(Schema.String) },
  Searched: { search: Schema.String },
  Paged: { pageIndex: Schema.Natural },
  PageSized: { pageSize: Schema.Int, pageIndex: Schema.Natural },
  Acted: { rowId: Schema.String, action: Schema.String },
  Copied: { ok: Schema.Boolean },
  Edited: { rowId: Schema.String, columnId: Schema.String, value: DataTableValue },
  LaidOut: { columns: TableColumns },
  Reordered: { rows: TableRows },
  Expanded: { expandedIds: Schema.Array(Schema.String) },
  Flag: { flag: Flag, enabled: Schema.Boolean },
  ResetPlayground: {},
  ReloadPlayground: {},
  Loaded: {},
  Undo: {},
  Redo: {},
  OpenView: { id: Schema.String },
  NewView: {},
  DeleteView: {},
  RestoreView: {},
  ReorderView: { id: Schema.String, target: Schema.String },
  StartRename: {},
  Named: { value: Schema.String },
  RenameDone: {},
  RenameCancelled: {},
  BatchOpen: { open: Schema.Boolean },
  Batch: { action: Schema.String },
})
const Model = Schema.Struct({
  rows: TableRows,
  columns: TableColumns,
  filters: Filters,
  sorting: Sorting,
  selectedIds: Schema.Array(Schema.String),
  expandedIds: Schema.Array(Schema.String),
  search: Schema.String,
  pageIndex: Schema.Natural,
  pageSize: Schema.Int,
  lastAction: Schema.String,
  loading: Schema.Boolean,
  past: Schema.Array(TableRows),
  future: Schema.Array(TableRows),
  views: Schema.Array(SavedView),
  active: Schema.String,
  viewDraft: Schema.NullOr(Schema.String),
  deletedView: Schema.NullOr(Schema.Struct({ view: SavedView, index: Schema.Natural })),
  nextId: Schema.Natural,
  selectable: Schema.Boolean,
  resizable: Schema.Boolean,
  reorderRows: Schema.Boolean,
  reorderColumns: Schema.Boolean,
  columnVisibility: Schema.Boolean,
  editable: Schema.Boolean,
  expandable: Schema.Boolean,
  showRowActions: Schema.Boolean,
  showTitle: Schema.Boolean,
  showFilters: Schema.Boolean,
  showSearch: Schema.Boolean,
  batchOpen: Schema.Boolean,
})
type Model = typeof Model.Type
const Variant = Schema.Literals(
  Object.keys(dataTableFixtures).filter((value): value is DataTableVariant =>
    Object.hasOwn(dataTableFixtures, value),
  ),
)
const variantOf = (variant: string | undefined) =>
  Schema.is(Variant)(variant) ? variant : 'playground'
const optionFilter = (id: string, values: readonly string[]): (typeof Filters.Type)[number] => ({
  id,
  value: { kind: 'options', op: 'is', values },
})
const stateOf = (model: Model): ViewState => ({
  filters: model.filters,
  sorting: model.sorting,
  search: model.search,
  hidden: model.columns.filter(({ hidden }) => hidden).map(({ id }) => id),
})
const applyView = (model: Model, state: ViewState) => ({
  filters: state.filters,
  sorting: state.sorting,
  search: state.search,
  pageIndex: 0,
  viewDraft: null,
  columns: model.columns.map((column) => ({ ...column, hidden: state.hidden.includes(column.id) })),
})
const changeRows = (model: Model, rows: typeof TableRows.Type) => ({
  rows,
  past: [...model.past.slice(-99), model.rows],
  future: [],
})
const actions = [
  { value: 'admin', label: 'Make admin' },
  { value: 'suspend', label: 'Suspend' },
  { value: 'remove', label: 'Remove from team' },
]
function memberAction(action: string, rows: Model['rows'], ids: readonly string[]) {
  const targets = new Set(ids)
  if (action === 'remove') return rows.filter(({ id }) => !targets.has(id))
  if (action !== 'admin' && action !== 'suspend') return rows
  return rows.map((row) =>
    targets.has(row.id)
      ? {
          ...row,
          values: {
            ...row.values,
            ...(action === 'admin' ? { role: 'Admin' } : { status: 'Suspended' }),
          },
        }
      : row,
  )
}
type PlaygroundContent = View.Content<
  typeof Message.Type,
  Scope.Scope | Router.Router | InputCopyWrite
>
type PlaygroundLayout = (
  h: Html.H<typeof Message.Type>,
  slots: {
    readonly appearance: typeof Appearance.Type
    readonly desktopPreferences: View.Outlet
    readonly preview: PlaygroundContent
    readonly controls: PlaygroundContent
    readonly source: PlaygroundContent
  },
) => PlaygroundContent

export const makeDataTableDemos = (name: string, layout: PlaygroundLayout) =>
  Html.component({
    name,
    props: Schema.Struct({ appearance: Appearance, variant: Schema.optionalKey(Schema.String) }),
    slots: ['desktopPreferences'],
    model: Model,
    message: Message,
    restore: false,
  }).make({
    init: ({ props }) => {
      const variant = variantOf(props.variant)
      const fixture = dataTableFixtures[variant]
      const saved = variant === 'saved-views'
      const playground = variant === 'playground'
      const gallery = variant === 'gallery'
      const active = saved ? initialViews.find(({ id }) => id === 'admins') : undefined
      return {
        rows: fixture.rows,
        columns: fixture.columns,
        filters:
          active?.state.filters ??
          (variant === 'filters'
            ? [
                optionFilter('status', ['Open', 'Overdue']),
                { id: 'amount', value: { kind: 'number', min: 500 } },
              ]
            : []),
        sorting:
          active?.state.sorting ??
          (playground || gallery
            ? [{ id: 'added', desc: true }]
            : variant === 'sorting'
              ? [{ id: 'amount', desc: true }]
              : []),
        selectedIds:
          variant === 'selection'
            ? ['2', '3', '5']
            : variant === 'reordering-rows'
              ? ['3', '4']
              : [],
        expandedIds:
          variant === 'sub-rows'
            ? ['brand', 'brand/type']
            : variant === 'keyboard'
              ? keyboardGroupsExpanded
              : [],
        search: '',
        pageIndex: 0,
        pageSize: playground ? 10 : gallery || variant === 'selection' ? 8 : 6,
        lastAction: '',
        loading: variant === 'loading',
        past: [],
        future: [],
        views: saved ? initialViews : [],
        active: active?.id ?? 'everyone',
        viewDraft: null,
        deletedView: null,
        nextId: 1,
        selectable:
          playground ||
          gallery ||
          variant === 'selection' ||
          variant === 'editable' ||
          variant === 'reordering-rows' ||
          variant === 'frozen' ||
          variant === 'sub-rows',
        resizable: playground || variant === 'columns' || variant === 'wrapped-text',
        reorderRows: variant === 'reordering-rows',
        reorderColumns: playground || gallery || variant === 'columns',
        columnVisibility: gallery || variant === 'selection' || variant === 'columns' || playground,
        editable: variant === 'editable' || variant === 'selection',
        expandable: !playground && !gallery,
        showRowActions: playground,
        showTitle: variant !== 'keyboard' && !gallery,
        showFilters: ![
          'gallery',
          'sorting',
          'search',
          'loading',
          'sub-rows',
          'keyboard',
          'reordering-rows',
          'frozen',
          'columns',
          'wrapped-text',
        ].includes(variant),
        showSearch: [
          'playground',
          'gallery',
          'selection',
          'sub-rows',
          'keyboard',
          'search',
        ].includes(variant),
        batchOpen: false,
      }
    },
    update: {
      Restored: ($, { config }) =>
        $.evolve({ ...defaults, ...config, batchOpen: false, selectedIds: [], pageIndex: 0 }),
      ResetPlayground: ($) =>
        $.evolve({ ...defaults, batchOpen: false, selectedIds: [], pageIndex: 0, pageSize: 10 }),
      ReloadPlayground: ($) =>
        $.evolve({
          rows: dataTableFixtures.playground.rows,
          columns: dataTableFixtures.playground.columns,
          sorting: [{ id: 'added', desc: true }],
          expandedIds: [],
          selectedIds: [],
          search: '',
          filters: [],
          pageIndex: 0,
          past: [],
          future: [],
        }),
      Filtered: ($, { filters }) => $.evolve({ filters, pageIndex: 0 }),
      Sorted: ($, { sorting }) => $.evolve({ sorting }),
      Selected: ($, { selectedIds }) => $.evolve({ selectedIds }),
      Searched: ($, { search }) => $.evolve({ search, pageIndex: 0 }),
      Paged: ($, { pageIndex }) => $.evolve({ pageIndex }),
      PageSized: ($, { pageSize, pageIndex }) => $.evolve({ pageSize, pageIndex }),
      Acted: ($, { rowId, action }) => {
        if (action === 'delete-component')
          return $.evolve(
            changeRows(
              $.model,
              $.model.rows.filter(({ id, parentId }) => id !== rowId && parentId !== rowId),
            ),
          )
        if (action === 'contact' || action === 'company') {
          const value = $.model.rows.find((row) => row.id === rowId)?.values[
            action === 'contact' ? 'email' : 'company'
          ]
          if (typeof value !== 'string') return $.model
          return $.evolve({}).run(
            InputCopyWrite.make({ value, generation: 0 }).pipe(
              Command.map((message) =>
                Message.Copied({ ok: message._tag === 'Completed' && message.ok }),
              ),
            ),
          )
        }
        const rows = memberAction(action, $.model.rows, [rowId])
        return $.evolve(
          rows === $.model.rows ? { lastAction: rowId + ': ' + action } : changeRows($.model, rows),
        )
      },
      Copied: ($, { ok }) =>
        $.evolve({ lastAction: ok ? 'Copied to clipboard' : 'Could not copy' }),
      Edited: ($, { rowId, columnId, value }) =>
        $.evolve(
          changeRows(
            $.model,
            $.model.rows.map((row) =>
              row.id === rowId ? { ...row, values: { ...row.values, [columnId]: value } } : row,
            ),
          ),
        ),
      LaidOut: ($, { columns }) => $.evolve({ columns }),
      Reordered: ($, { rows }) => $.evolve(changeRows($.model, rows)),
      Expanded: ($, { expandedIds }) => $.evolve({ expandedIds }),
      Flag: ($, { flag, enabled }) => $.evolve({ [flag]: enabled }),
      Loaded: ($) => $.evolve({ loading: !$.model.loading }),
      Undo: ($) => {
        const rows = $.model.past.at(-1)
        return rows
          ? $.evolve({
              rows,
              past: $.model.past.slice(0, -1),
              future: [$.model.rows, ...$.model.future],
            })
          : $.model
      },
      Redo: ($) => {
        const rows = $.model.future[0]
        return rows
          ? $.evolve({
              rows,
              past: [...$.model.past, $.model.rows],
              future: $.model.future.slice(1),
            })
          : $.model
      },
      OpenView: ($, { id }) => {
        const state =
          id === 'everyone' ? everyone : $.model.views.find((view) => view.id === id)?.state
        return state ? $.evolve({ ...applyView($.model, state), active: id }) : $.model
      },
      NewView: ($) => {
        const id = 'view-' + $.model.nextId
        const name = 'View ' + $.model.nextId
        return $.evolve({
          views: [...$.model.views, { id, name, state: stateOf($.model) }],
          active: id,
          viewDraft: name,
          nextId: $.model.nextId + 1,
        })
      },
      DeleteView: ($) => {
        const index = $.model.views.findIndex((view) => view.id === $.model.active)
        const view = $.model.views[index]
        if (!view) return $.model
        return $.evolve({
          ...applyView($.model, everyone),
          active: 'everyone',
          views: $.model.views.filter((item) => item.id !== view.id),
          deletedView: { view, index },
        })
      },
      RestoreView: ($) => {
        const removed = $.model.deletedView
        if (!removed) return $.model
        const { view, index } = removed
        return $.evolve({
          ...applyView($.model, view.state),
          active: view.id,
          deletedView: null,
          views: [...$.model.views.slice(0, index), view, ...$.model.views.slice(index)],
        })
      },
      ReorderView: ($, { id, target }) => {
        const from = $.model.views.findIndex((view) => view.id === id)
        const to = $.model.views.findIndex((view) => view.id === target)
        const item = $.model.views[from]
        if (!item || to < 0 || from === to) return $.model
        const views = $.model.views.filter((view) => view.id !== id)
        return $.evolve({ views: [...views.slice(0, to), item, ...views.slice(to)] })
      },
      StartRename: ($) =>
        $.evolve({
          viewDraft: $.model.views.find((view) => view.id === $.model.active)?.name ?? null,
        }),
      Named: ($, { value }) => $.evolve({ viewDraft: value }),
      RenameDone: ($) => {
        const name = $.model.viewDraft?.trim()
        return $.evolve({
          viewDraft: null,
          views: name
            ? $.model.views.map((view) => (view.id === $.model.active ? { ...view, name } : view))
            : $.model.views,
        })
      },
      RenameCancelled: ($) => $.evolve({ viewDraft: null }),
      BatchOpen: ($, { open }) => $.evolve({ batchOpen: open }),
      Batch: ($, { action }) => {
        const rows = memberAction(action, $.model.rows, $.model.selectedIds)
        return $.evolve({
          ...changeRows($.model, rows),
          batchOpen: false,
          selectedIds: action === 'remove' ? [] : $.model.selectedIds,
        })
      },
    },
    view: (h, model) => {
      const variant = variantOf(h.props.variant)
      const fixture = dataTableFixtures[variant]
      const appearance = h.props.appearance
      const { size, shape } = appearance
      const saved = variant === 'saved-views'
      const selected =
        model.active === 'everyone'
          ? everyone
          : model.views.find(({ id }) => id === model.active)?.state
      const team = variant === 'selection'
      const playground = variant === 'playground'
      const gallery = variant === 'gallery'
      const playback = variant === 'sorting' || variant === 'search' ? variant : undefined
      const root = h.div.class('relative flex w-full min-w-0 max-w-full flex-col gap-3')
      const savedTools = saved
        ? savedViewControls(h, {
            appearance,
            views: model.views,
            active: model.active,
            draft: model.viewDraft,
            dirty: !selected || viewKey(selected) !== viewKey(stateOf(model)),
            deleted: model.deletedView !== null,
            select: (id) => Message.OpenView({ id }),
            added: Message.NewView(),
            removed: Message.DeleteView(),
            restored: Message.RestoreView(),
            rename: Message.StartRename(),
            named: (value) => Message.Named({ value }),
            renameDone: Message.RenameDone(),
            renameCancelled: Message.RenameCancelled(),
            reorder: (id, target) => Message.ReorderView({ id, target }),
          })
        : undefined
      const loadingButton =
        variant === 'loading'
          ? Button(h, {
              variant: 'tertiary',
              shape,
              buttonSize: size,
              onPress: Message.Loaded(),
              children: [model.loading ? 'Finish loading' : 'Load again'],
            })
          : undefined
      const preview = (
        playback ? root.onMount(PlayTableSpecimen({ kind: playback })) : root
      ).children(
        playback && tableDemoCursor(h),
        DataTable(h, {
          key: 'table',
          ...(savedTools === undefined && loadingButton === undefined
            ? {}
            : {
                slots: {
                  ...(savedTools === undefined ? {} : { beforeTable: savedTools.tabs }),
                  toolbarEnd: loadingButton ?? savedTools?.actions,
                },
              }),
          props: {
            id: 'showcase-table-' + variant,
            label: fixture.label,
            showTitle: model.showTitle,
            rowHover: variant !== 'keyboard',
            history: playground || team || variant === 'editable' || variant === 'reordering-rows',
            batchShortcut: team,
            showFilters: model.showFilters,
            showSearch: model.showSearch,
            ...(playground || gallery
              ? { searchPlaceholder: 'Search components…', searchColumn: 'name' }
              : {}),
            ...(variant === 'keyboard' ? {} : { toolbar: 'icons' as const }),
            showFooter: playground || gallery || team || variant === 'keyboard',
            ...(gallery ? { className: 'gap-3' } : {}),
            filtersInitiallyHidden: saved,
            ...(variant === 'search'
              ? {
                  searchCollapsible: false,
                  emptyState: {
                    title: 'No payments match',
                    description: 'Try an email, a status, or an amount.',
                  },
                }
              : variant === 'filters'
                ? { emptyState: { title: 'No invoices match' } }
                : gallery
                  ? {
                      emptyState: {
                        title: 'No components match',
                        description: 'Try a name like Dialog or Tabs.',
                      },
                    }
                  : {}),
            ...(variant === 'keyboard' ? { searchPlaceholder: 'Search shortcuts…' } : {}),
            ...(variant === 'search' ? { searchPlaceholder: 'Search payments…' } : {}),
            ...(team || variant === 'sub-rows'
              ? {
                  searchColumn: 'name',
                  searchPlaceholder: team ? 'Search people…' : 'Search files…',
                }
              : {}),
            columns: model.columns,
            rows: model.expandable ? model.rows : model.rows.filter(({ parentId }) => !parentId),
            filters: model.filters,
            sorting: model.sorting,
            selectedIds: model.selectedIds,
            expandedIds: model.expandedIds,
            search: model.search,
            pageIndex: model.pageIndex,
            selectable: model.selectable,
            loading: model.loading,
            resizable: model.resizable,
            reorderColumns: model.reorderColumns,
            reorderRows: model.reorderRows,
            columnVisibility: model.columnVisibility,
            editable: model.editable,
            ...(playground || gallery || team || saved ? { pageSize: model.pageSize } : {}),
            ...(playground
              ? { pageSizes: [5, 10, 20] }
              : gallery
                ? { pageSizes: [8, 16, 32] }
                : {}),
            ...(team
              ? { rowActions: actions }
              : variant === 'frozen'
                ? {
                    rowActions: [
                      { value: 'contact', label: 'Copy email' },
                      { value: 'company', label: 'Copy company' },
                    ],
                  }
                : model.showRowActions
                  ? { rowActions: [{ value: 'delete-component', label: 'Delete' }] }
                  : {}),
            size,
            shape,
          },
          onEmit: {
            FiltersRequested: Message.Filtered,
            SortingRequested: Message.Sorted,
            SelectionRequested: Message.Selected,
            SearchRequested: Message.Searched,
            PageRequested: Message.Paged,
            PageSizeRequested: Message.PageSized,
            RowActionRequested: Message.Acted,
            CellEditRequested: Message.Edited,
            ColumnsRequested: Message.LaidOut,
            RowsRequested: Message.Reordered,
            ExpandedRequested: Message.Expanded,
            UndoRequested: () => Message.Undo(),
            RedoRequested: () => Message.Redo(),
            BatchActionRequested: () => Message.BatchOpen({ open: true }),
          },
        }),
        team &&
          model.selectedIds.length > 0 &&
          h.div.class('absolute bottom-16 left-1/2 z-40 -translate-x-1/2').children(
            Dropdown(h, {
              key: 'team-actions',
              trigger: 'Actions for ' + model.selectedIds.length + ' selected',
              ariaLabel: 'Selection actions',
              size,
              shape,
              props: { open: model.batchOpen, items: actions },
              onEmit: {
                RequestedOpen: () => Message.BatchOpen({ open: true }),
                RequestedClose: () => Message.BatchOpen({ open: false }),
                Picked: ({ value }) => Message.Batch({ action: value }),
                Highlighted: () => undefined,
                RequestedQuery: () => undefined,
                Settled: () => undefined,
              },
            }),
          ),
        variant === 'keyboard' &&
          h.p
            .class('text-site-caption text-muted-foreground')
            .children('⌘ is Ctrl on Windows and Linux. A row under the pointer counts as focused.'),
        model.lastAction && h.output.class('block text-sm').children(model.lastAction),
      )
      if (!playground)
        return gallery || variant === 'keyboard'
          ? preview
          : h.div.class('w-full min-w-0 px-4 py-12 sm:px-8').children(preview)
      const config = tablePlaygroundConfig(model)
      return layout(h, {
        appearance,
        desktopPreferences: h.slots.desktopPreferences,
        preview,
        source: tablePlaygroundPreset.source(h, config, appearance),
        controls: h.section
          .attr('aria-label', 'DataTable playground controls')
          .onMount(
            tablePlaygroundPreset
              .mount({ config })
              .pipe(Mount.map((config) => Message.Restored({ config }))),
          )
          .class('space-y-3')
          .children(
            h.div
              .class('flex items-center justify-between gap-2 border-b border-border px-2 pb-2')
              .children(
                h.h2.class('text-site-caption font-medium').children('Playground variant'),
                Button(h, {
                  variant: 'ghost',
                  buttonSize: 'compact',
                  shape,
                  onPress: Message.ResetPlayground(),
                  children: ['Reset'],
                }),
              ),
            tablePlaygroundGroups.map(({ label, flags }) =>
              h.fieldset
                .key(label)
                .class('min-w-0 space-y-1 px-2')
                .children(
                  h.legend.class('text-site-caption font-medium').children(label),
                  flags.map((flag) =>
                    Switch(h, {
                      key: flag,
                      props: {
                        id: 'data-table-playground-' + flag,
                        label: flagLabels[flag],
                        checked: model[flag],
                        layout: 'settings-row',
                        className: 'px-0',
                        size: 'compact',
                        shape,
                      },
                      onEmit: ({ checked }) => Message.Flag({ flag, enabled: checked }),
                    }),
                  ),
                ),
            ),
            Button(h, {
              variant: 'ghost',
              shape,
              buttonSize: 'compact',
              onPress: Message.ReloadPlayground(),
              children: ['Reload data'],
            }),
            tablePlaygroundPreset.tools(h, config, appearance),
          ),
      })
    },
  })

export const DataTableDemos = makeDataTableDemos(
  'Showcase.DataTableDemos',
  (h, { controls, preview }) => h.div.class('min-w-0 space-y-6').children(preview, controls),
)

export { ScrollAreaDemos } from './table-scroll-demo'
