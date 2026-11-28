/* @license Derived from Fluid Functionalism f8014098. MIT. See NOTICE. */
import type { Html } from '@effect/ui/html'
import {
  Table,
  TableHead,
  TableHeader,
  TableBody,
  TableRow,
  TableCell,
  TableEmpty,
} from './table.js'
import { Checkbox } from './checkbox.js'
import { Dropdown } from './dropdown.js'
import {
  Message,
  text,
  type DataTableProps,
  type DataTableRow,
  type DataTableColumn,
  type Model,
} from './data-table-state.js'

type H = Html.H<Message>
interface RowMenuParts {
  readonly context: (
    row: Html.Element<Message, never, Html.Events, HTMLDivElement, 'div'>,
  ) => Html.Element<Message, never, Html.Events, HTMLDivElement, 'div'>
  readonly trigger: (
    button: Html.Element<Message, never, Html.Events, HTMLButtonElement, 'button'>,
  ) => Html.Element<Message, never, Html.Events, HTMLButtonElement, 'button'>
}
function orderedColumns(props: DataTableProps) {
  return [
    ...props.columns.filter((column) => column.pin === 'left'),
    ...props.columns.filter((column) => !column.pin),
    ...props.columns.filter((column) => column.pin === 'right'),
  ]
}
const pinStyle: (
  props: DataTableProps,
  columns: ReadonlyArray<DataTableColumn>,
  column: DataTableColumn,
) => Readonly<Record<string, string>> = (props, columns, column) => {
  if (!column.pin)
    return { width: `${column.width ?? 166}px`, minWidth: `${column.width ?? 166}px` }
  const index = columns.findIndex((item) => item.id === column.id)
  const preceding = column.pin === 'left' ? columns.slice(0, index) : columns.slice(index + 1)
  const offset = preceding
    .filter((item) => item.pin === column.pin)
    .reduce((sum, item) => sum + (item.width ?? 166), 0)
  return {
    position: 'sticky',
    zIndex: '20',
    background: 'var(--background)',
    width: `${column.width ?? 166}px`,
    minWidth: `${column.width ?? 166}px`,
    [column.pin]: `${offset + (column.pin === 'left' ? (props.selectable ? 36 : 0) : props.rowActions?.length ? 36 : 0)}px`,
  }
}
function layers(h: H, pinned: boolean) {
  return h.div
    .attr('aria-hidden', 'true')
    .class('fluid-data-table-cell-layers pointer-events-none absolute inset-0 overflow-hidden')
    .children(
      h.div.class('fluid-data-table-selection absolute inset-0 bg-active'),
      h.div
        .attrs({ 'data-grid-pin-hover': pinned ? '' : undefined })
        .class('fluid-data-table-hover absolute inset-0 bg-hover'),
    )
}
function checkbox(
  h: H,
  props: DataTableProps,
  id: string,
  label: string,
  checked: boolean,
  mixed: boolean,
  event: (checked: boolean) => Message,
) {
  return Checkbox(h, {
    key: id,
    props: {
      id: `${props.id}-${id}`,
      label,
      checked,
      indeterminate: mixed,
      disabled: props.disabled === true || props.loading === true,
      className: '[&>span:last-child]:sr-only',
      size: props.size ?? 'default',
      shape: props.shape ?? 'rounded',
      reducedMotion: props.reducedMotion ?? 'user',
    },
    onEmit: { ChangeRequested: ({ checked }) => event(checked) },
  })
}
export function dataTableMarkup(
  h: H,
  props: DataTableProps,
  model: Model,
  rows: ReadonlyArray<DataTableRow>,
  menu: RowMenuParts,
) {
  const columns = orderedColumns(props)
  const selected = props.selectedIds ?? []
  const all = rows.length > 0 && rows.every((row) => selected.includes(row.id))
  const some = rows.some((row) => selected.includes(row.id))
  const totalColumns =
    columns.length + (props.selectable ? 1 : 0) + (props.rowActions?.length ? 1 : 0)
  return h.div
    .class('fluid-data-table-scroll relative overflow-auto rounded-md border border-border')
    .children(
      Table(h, {
        size: props.size ?? 'default',
        className: 'table-fixed',
        children: [
          TableHeader(h, {
            children: [
              TableRow(h, {
                children: [
                  props.selectable &&
                    TableHead(h, {
                      className: 'sticky left-0 z-30 w-9 min-w-9 bg-background !px-2.5',
                      children: [
                        checkbox(
                          h,
                          props,
                          'select-page',
                          'Select all rows on this page',
                          all,
                          !all && some,
                          (checked) => Message.SelectedPage({ checked }),
                        ),
                      ],
                    }),
                  ...columns.map((column) => {
                    const sort = props.sorting?.find((sort) => sort.id === column.id)
                    return TableHead(h, {
                      className: 'relative group/column',
                      children: [
                        column.sortable === false
                          ? h.span.children(column.header)
                          : Dropdown(h, {
                              key: `sort-${column.id}`,
                              ariaLabel: column.header,
                              trigger: column.header + (sort ? (sort.desc ? ' ↓' : ' ↑') : ''),
                              size: props.size ?? 'default',
                              shape: props.shape ?? 'rounded',
                              reducedMotion: props.reducedMotion ?? 'user',
                              props: {
                                open: model.columnOpen === column.id,
                                disabled: props.disabled === true,
                                items: [
                                  { value: 'asc', label: 'Sort ascending' },
                                  { value: 'desc', label: 'Sort descending' },
                                  { value: 'none', label: 'Clear sort' },
                                ],
                              },
                              onEmit: {
                                RequestedOpen: () => Message.ColumnOpen({ id: column.id }),
                                RequestedClose: () => Message.ColumnOpen({ id: null }),
                                Picked: ({ value }) =>
                                  Message.Sorted({
                                    id: column.id,
                                    direction: value === 'asc' || value === 'desc' ? value : null,
                                  }),
                                Highlighted: () => undefined,
                                RequestedQuery: () => undefined,
                                Settled: () => undefined,
                              },
                            }),
                      ],
                    })
                      .key(column.id)
                      .style(pinStyle(props, columns, column))
                      .attrs({
                        'data-grid-column': column.id,
                        'aria-sort': sort ? (sort.desc ? 'descending' : 'ascending') : 'none',
                      })
                  }),
                  !!props.rowActions?.length &&
                    TableHead(h, {
                      className: 'sticky right-0 z-30 w-9 min-w-9 bg-background',
                      children: [h.span.class('sr-only').children('Actions')],
                    }),
                ],
              }),
            ],
          }),
          TableBody(h, {
            children: props.loading
              ? Array.from({ length: Math.min(props.pageSize ?? 5, 10) }, (_, index) =>
                  TableRow(h, {
                    index,
                    children: [
                      h.td
                        .attr('colspan', String(totalColumns))
                        .class('p-3')
                        .children(
                          h.div
                            .attr('aria-hidden', 'true')
                            .class('h-4 w-full rounded bg-hover motion-safe:animate-pulse'),
                        ),
                    ],
                  }).key(`loading-${index}`),
                )
              : rows.length === 0
                ? [
                    TableEmpty(h, {
                      columns: totalColumns,
                      title: props.rows.length === 0 || props.empty ? 'No data' : 'No results',
                      description:
                        props.rows.length === 0 || props.empty
                          ? 'No rows to display.'
                          : 'Try adjusting your search or filters.',
                    }),
                  ]
                : rows.map((row, index) => {
                    const isSelected = selected.includes(row.id)
                    const rowNode = TableRow(h, {
                      index,
                      ...(props.selectable ? { selected: isSelected } : {}),
                      active: model.activeRow === row.id,
                      children: [
                        props.selectable &&
                          TableCell(h, {
                            className: 'sticky left-0 z-20 w-9 bg-background !px-2.5',
                            children: [
                              layers(h, true),
                              h.div
                                .class('relative z-10')
                                .children(
                                  checkbox(
                                    h,
                                    props,
                                    `select-${row.id}`,
                                    `Select row ${row.id}`,
                                    isSelected,
                                    false,
                                    (checked) => Message.Selected({ id: row.id, checked }),
                                  ),
                                ),
                            ],
                          }),
                        ...columns.map((column) =>
                          TableCell(h, {
                            className: 'relative',
                            children: [
                              layers(h, !!column.pin),
                              props.rowActions?.length
                                ? menu.context(
                                    h.div
                                      .id(`${props.id}-context-${row.id}-${column.id}`)
                                      .attr('tabindex', column.id === columns[0]?.id ? '0' : '-1')
                                      .class(
                                        'absolute inset-0 z-10 flex min-w-0 items-center px-3 truncate outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]',
                                      )
                                      .children(
                                        h.span
                                          .class('min-w-0 truncate')
                                          .children(text(row.values[column.id])),
                                      ),
                                  )
                                : h.div
                                    .class('relative z-10 min-w-0 truncate')
                                    .children(text(row.values[column.id])),
                            ],
                          })
                            .key(column.id)
                            .style(pinStyle(props, columns, column))
                            .attr('data-grid-column', column.id),
                        ),
                        !!props.rowActions?.length &&
                          TableCell(h, {
                            className: 'sticky right-0 z-20 w-9 bg-background !px-1',
                            children: [
                              layers(h, true),
                              menu.trigger(
                                h.button
                                  .id(`${props.id}-action-${row.id}`)
                                  .attrs({
                                    type: 'button',
                                    'aria-label': `Actions for row ${row.id}`,
                                  })
                                  .class(
                                    'relative z-10 flex size-7 items-center justify-center rounded outline-none hover:bg-hover focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]',
                                  )
                                  .children('⋯'),
                              ),
                            ],
                          }),
                      ],
                    })
                      .key(row.id)
                      .id(`${props.id}-row-${row.id}`)
                      .attrs({
                        'data-grid-row': row.id,
                        'data-selected': isSelected ? '' : undefined,
                      })
                      .on('mouseenter', Message.Hovered({ id: row.id }))
                      .on('mouseleave', Message.Hovered({ id: null }))
                    return rowNode
                  }),
          }),
        ],
      }),
    )
}
