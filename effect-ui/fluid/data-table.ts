/* @license Derived from Fluid Functionalism f8014098. MIT. See NOTICE. */
import { Html } from '@effect/ui/html'
import { Menu } from '@effect/ui-kit'
import {
  DataTableProps,
  DataTableEvents,
  Model,
  Message,
  initialFilter,
  pageRows,
  matchingRows,
} from './data-table-state.js'
import { filterControls } from './data-table-filters.js'
import { dataTableMarkup } from './data-table-view.js'
import { panelClass, positionerClass, rowClass } from './native-menu.js'
import { Input } from './input.js'
import { Button } from './button.js'
export {
  DataTableProps,
  DataTableEvents,
  DataTableRow,
  DataTableColumn,
  DataTableValue,
  DataTableFilterValue,
  Filters,
  Sorting,
} from './data-table-state.js'

/** Data belongs to the caller; this child owns only transient menus, hover and filter visibility. */
export const DataTable = Html.component({
  name: 'FluidDataTable',
  props: DataTableProps,
  model: Model,
  message: Message,
  events: DataTableEvents,
  restore: false,
}).make({
  init: () => ({
    filterOpen: null,
    columnOpen: null,
    contextRow: null,
    activeRow: null,
    filtersHidden: false,
  }),
  update: {
    FilterOpen: ($, { id }) => $.evolve({ filterOpen: $.props.disabled ? null : id }),
    FilterAdded: ($, { id }) => {
      const column = $.props.columns.find((column) => column.id === id)
      if (
        $.props.disabled ||
        !column ||
        column.filter === false ||
        $.props.filters?.some((filter) => filter.id === id)
      )
        return $.model
      return $.evolve({ filterOpen: null, filtersHidden: false }).emit(
        DataTableEvents.FiltersRequested({
          filters: [...($.props.filters ?? []), { id, value: initialFilter(column) }],
        }),
      )
    },
    FilterChanged: ($, { id, value }) =>
      $.props.disabled
        ? $.model
        : $.emit(
            DataTableEvents.FiltersRequested({
              filters:
                value === null
                  ? ($.props.filters ?? []).filter((filter) => filter.id !== id)
                  : ($.props.filters ?? []).map((filter) =>
                      filter.id === id ? { id, value } : filter,
                    ),
            }),
          ),
    FiltersToggled: ($) => $.evolve({ filtersHidden: !$.model.filtersHidden }),
    ColumnOpen: ($, { id }) => $.evolve({ columnOpen: $.props.disabled ? null : id }),
    Sorted: ($, { id, direction }) =>
      $.props.disabled
        ? $.model
        : $.evolve({ columnOpen: null }).emit(
            DataTableEvents.SortingRequested({
              sorting: direction === null ? [] : [{ id, desc: direction === 'desc' }],
            }),
          ),
    Selected: ($, { id, checked }) =>
      $.props.disabled || !$.props.selectable
        ? $.model
        : $.emit(
            DataTableEvents.SelectionRequested({
              selectedIds: checked
                ? [...new Set([...($.props.selectedIds ?? []), id])]
                : ($.props.selectedIds ?? []).filter((item) => item !== id),
            }),
          ),
    SelectedPage: ($, { checked }) => {
      if ($.props.disabled || !$.props.selectable) return $.model
      const ids = pageRows($.props).map((row) => row.id)
      return $.emit(
        DataTableEvents.SelectionRequested({
          selectedIds: checked
            ? [...new Set([...($.props.selectedIds ?? []), ...ids])]
            : ($.props.selectedIds ?? []).filter((id) => !ids.includes(id)),
        }),
      )
    },
    Searched: ($, { search }) =>
      $.props.disabled ? $.model : $.emit(DataTableEvents.SearchRequested({ search })),
    Paged: ($, { pageIndex }) =>
      $.props.disabled ? $.model : $.emit(DataTableEvents.PageRequested({ pageIndex })),
    ContextOpened: ($, { triggerId }) =>
      $.evolve({
        contextRow: $.props.disabled
          ? null
          : ($.props.rows.find(
              (row) =>
                $.props.columns.some(
                  (column) => triggerId === `${$.props.id}-context-${row.id}-${column.id}`,
                ) || triggerId === `${$.props.id}-action-${row.id}`,
            )?.id ?? null),
      }),
    ContextClosed: ($) => $.evolve({ contextRow: null }),
    ActionPicked: ($, { action }) =>
      $.props.disabled || $.model.contextRow === null
        ? $.model
        : $.evolve({ contextRow: null }).emit(
            DataTableEvents.RowActionRequested({ rowId: $.model.contextRow, action }),
          ),
    Hovered: ($, { id }) => $.evolve({ activeRow: id }),
  },
  view: (h, model) => {
    const props = h.props
    const rows = pageRows(props)
    const count = matchingRows(props).length
    const pageSize = props.pageSize ?? Math.max(1, count)
    const pageCount = Math.max(1, Math.ceil(count / pageSize))
    const pageIndex = Math.min(props.pageIndex ?? 0, pageCount - 1)
    return h.section
      .id(props.id)
      .attrs({
        'aria-label': props.label,
        'data-slot': 'data-table',
        'aria-busy': String(props.loading === true),
        'data-reduced-motion': props.reducedMotion ?? 'user',
      })
      .class(`fluid-data-table flex flex-col gap-2 ${props.className ?? ''}`)
      .children(
        h.div.class('flex items-start justify-between gap-2').children(
          filterControls(h, props, model),
          Input(h, {
            id: `${props.id}-search`,
            value: props.search ?? '',
            ariaLabel: `Search ${props.label}`,
            type: 'search',
            placeholder: 'Search…',
            disabled: props.disabled === true,
            onUpdate: ({ value }) => Message.Searched({ search: value }),
            size: props.size ?? 'default',
          }),
        ),
        Menu(h, {
          key: 'row-context',
          props: {
            open: model.contextRow !== null,
            modal: false,
            disabled: props.disabled === true,
            sideOffset: 4,
            items: props.rowActions ?? [],
          },
          onEmit: {
            RequestedOpen: ({ triggerId }) => Message.ContextOpened({ triggerId }),
            RequestedClose: () => Message.ContextClosed(),
            Picked: ({ value }) => Message.ActionPicked({ action: value }),
            Highlighted: () => undefined,
            RequestedQuery: () => undefined,
            Settled: () => undefined,
          },
          view: (parts) =>
            h.div.class('relative').children(
              dataTableMarkup(h, props, model, rows, {
                context: (row) => parts.contextTrigger(row),
                trigger: (button) => parts.trigger({ element: button }),
              }),
              parts
                .positioner(h.div)
                .class(positionerClass)
                .children(
                  parts
                    .popup(h.div)
                    .attr('aria-label', 'Row actions')
                    .class(panelClass(props))
                    .children(
                      (props.rowActions ?? []).map((action) =>
                        parts
                          .item({ element: h.div, value: action.value })
                          .class(rowClass(props))
                          .children(action.label),
                      ),
                    ),
                ),
            ),
        }),
        h.div
          .class('flex items-center justify-between gap-2 text-caption text-muted-foreground')
          .children(
            h.span
              .attr('aria-live', 'polite')
              .children(
                props.selectable
                  ? `${props.selectedIds?.length ?? 0} of ${count} rows selected`
                  : `${count} rows`,
              ),
            props.pageSize !== undefined &&
              h.div.class('flex items-center gap-2').children(
                Button(h, {
                  variant: 'ghost',
                  buttonSize: 'compact',
                  ariaLabel: 'Previous page',
                  disabled: props.disabled === true || pageIndex === 0,
                  onPress: Message.Paged({ pageIndex: Math.max(0, pageIndex - 1) }),
                  children: ['Previous'],
                }),
                h.span.children(`Page ${pageIndex + 1} of ${pageCount}`),
                Button(h, {
                  variant: 'ghost',
                  buttonSize: 'compact',
                  ariaLabel: 'Next page',
                  disabled: props.disabled === true || pageIndex + 1 >= pageCount,
                  onPress: Message.Paged({ pageIndex: pageIndex + 1 }),
                  children: ['Next'],
                }),
              ),
          ),
      )
  },
})
