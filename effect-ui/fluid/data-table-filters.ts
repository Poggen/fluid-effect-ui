/* @license Derived from Fluid Functionalism f8014098. MIT. See NOTICE. */
import type { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Select } from './select.js'
import { Dropdown } from './dropdown.js'
import { Button } from './button.js'
import { tableToolIcon } from './data-table-toolbar.js'
import {
  Message,
  TextOperator,
  type DataTableProps,
  type DataTableColumn,
  type DataTableFilterValue,
  type Model,
  text,
} from './data-table-state.js'

const textOperators: ReadonlyArray<typeof TextOperator.Type> = [
  'is',
  'is not',
  'contains',
  'does not contain',
  'starts with',
  'ends with',
  'is empty',
  'is not empty',
]
const segment =
  'min-w-12 max-w-32 bg-transparent px-1 outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]'

export function filterControls(
  h: Html.H<Message>,
  props: DataTableProps,
  model: Model,
  part: 'both' | 'trigger' | 'chips',
) {
  const filters = props.filters ?? []
  const iconTrigger = props.toolbar === 'icons' && filters.length === 0
  const available = props.columns.filter(
    (column) => column.filter !== false && !filters.some((filter) => filter.id === column.id),
  )
  const compactChips = part === 'chips'
  const add = (useIcon = iconTrigger) =>
    Select(h, {
      key: 'add-filter',
      ariaLabel: 'Add a filter',
      variant: 'borderless',
      size: useIcon ? (props.size ?? 'default') : 'compact',
      ...(useIcon
        ? {
            leading: tableToolIcon(h, compactChips ? 'add' : 'filters'),
            triggerClassName:
              'size-9 min-w-0 justify-center p-0 text-muted-foreground [&>span]:sr-only',
          }
        : {}),
      shape: props.shape ?? 'rounded',
      reducedMotion: props.reducedMotion ?? 'user',
      props: {
        id: `${props.id}-add-filter`,
        open: model.filterOpen === '$add',
        value: null,
        placeholder: 'Add filter',
        disabled: props.disabled === true || available.length === 0,
        items: available.map((column) => ({ value: column.id, label: column.header })),
      },
      onEmit: {
        Settled: () => undefined,
        RequestedOpen: () => Message.FilterOpen({ id: '$add' }),
        RequestedClose: () => Message.FilterOpen({ id: null }),
        Picked: ({ value }) =>
          typeof value === 'string' ? Message.FilterAdded({ id: value }) : undefined,
      },
    })
  const trigger = () =>
    h.div.class('flex items-center gap-2').children(
      filters.length === 0
        ? add()
        : Button(h, {
            variant: 'ghost',
            buttonSize:
              part === 'trigger' ? (props.size === 'compact' ? 'icon-compact' : 'icon') : 'compact',
            shape: props.shape ?? 'rounded',
            ariaLabel: `Filters (${filters.length})`,
            className: part === 'trigger' && !model.filtersHidden ? 'bg-active' : '',
            disabled: props.disabled === true,
            onPress: Message.FiltersToggled(),
            children: [
              part === 'trigger' ? tableToolIcon(h, 'filters') : `Filters (${filters.length})`,
            ],
          }).attr('aria-expanded', String(!model.filtersHidden)),
    )
  const chips = () =>
    filters.length > 0 &&
    !model.filtersHidden &&
    h.div
      .attr('aria-label', 'Active filters')
      .class(
        part === 'chips'
          ? 'flex flex-wrap items-center gap-1'
          : 'flex flex-wrap items-center gap-1.5',
      )
      .children(
        filters.map((filter) => {
          const column = props.columns.find((column) => column.id === filter.id)
          if (!column) return null
          return h.div
            .key(column.id)
            .class(
              `inline-flex items-center gap-1 bg-hover px-1 text-caption ${part === 'chips' ? 'h-9' : 'h-7'} ${props.shape === 'sharp' ? '' : 'rounded-md'}`,
            )
            .children(
              h.span.class('pl-1 font-medium').children(column.header),
              filterFields(h, props, model, column, filter.value, compactChips),
              Button(h, {
                variant: 'ghost',
                buttonSize: 'icon-compact',
                ariaLabel: `Remove ${column.header} filter`,
                disabled: props.disabled === true,
                onPress: Message.FilterChanged({ id: column.id, value: null }),
                children: ['×'],
              }),
            )
        }),
        add(compactChips),
      )
  if (part === 'trigger') return trigger()
  if (part === 'chips') return chips()
  return h.div.class('flex flex-col gap-2').children(trigger(), chips())
}
function filterFields(
  h: Html.H<Message>,
  props: DataTableProps,
  model: Model,
  column: DataTableColumn,
  value: DataTableFilterValue,
  compactChips: boolean,
) {
  const change = (value: DataTableFilterValue) => Message.FilterChanged({ id: column.id, value })
  const input = (
    label: string,
    type: string,
    content: string,
    accept: (input: string) => DataTableFilterValue,
    placeholder?: string,
  ) =>
    h.input
      .attrs({ type, 'aria-label': label, placeholder })
      .value(content)
      .disabled(props.disabled === true)
      .class(
        compactChips && type === 'number'
          ? 'w-11 min-w-0 bg-transparent px-1 [appearance:textfield] outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'
          : segment,
      )
      .on('input', ({ value }) => change(accept(value)))
  const operator = (
    items: ReadonlyArray<string>,
    selected: string,
    accept: (next: string) => DataTableFilterValue,
  ) =>
    Select(h, {
      key: `${column.id}-operator`,
      ariaLabel: `${column.header} operator`,
      size: 'compact',
      variant: 'borderless',
      triggerClassName: '!min-w-0',
      shape: props.shape ?? 'rounded',
      reducedMotion: props.reducedMotion ?? 'user',
      props: {
        open: model.filterOpen === column.id,
        value: selected,
        disabled: props.disabled === true,
        items: items.map((value) => ({ value, label: value })),
      },
      onEmit: {
        Settled: () => undefined,
        RequestedOpen: () => Message.FilterOpen({ id: column.id }),
        RequestedClose: () => Message.FilterOpen({ id: null }),
        Picked: ({ value }) => (typeof value === 'string' ? change(accept(value)) : undefined),
      },
    })
  switch (value.kind) {
    case 'text':
      return [
        operator(textOperators, value.op, (op) =>
          Schema.is(TextOperator)(op) ? { ...value, op } : value,
        ),
        value.op !== 'is empty' &&
          value.op !== 'is not empty' &&
          input(`${column.header} ${value.op}`, 'text', value.query, (query) => ({
            ...value,
            query,
          })),
      ]
    case 'number': {
      const range = (key: 'min' | 'max') =>
        input(
          `${column.header} ${key}`,
          'number',
          String(value[key] ?? ''),
          (content) => {
            const next = { ...value }
            if (content === '' || !Number.isFinite(Number(content))) delete next[key]
            else next[key] = Number(content)
            return next
          },
          compactChips ? key : undefined,
        )
      return [h.span.children('from'), range('min'), h.span.children('to'), range('max')]
    }
    case 'date':
      return [
        operator(['between', 'before', 'after'], value.op, (op) =>
          op === 'between' || op === 'before' || op === 'after' ? { ...value, op } : value,
        ),
        value.op !== 'before' &&
          input(`${column.header} from`, 'date', value.from, (from) => ({ ...value, from })),
        value.op !== 'after' &&
          input(`${column.header} to`, 'date', value.to, (to) => ({ ...value, to })),
      ]
    case 'options': {
      const options =
        column.options ??
        [
          ...new Set(
            props.rows.flatMap((row) => {
              const content = row.values[column.id]
              return Array.isArray(content) ? content : content == null ? [] : [text(content)]
            }),
          ),
        ].map((value) => ({ value, label: value }))
      return [
        operator(['is', 'is not'], value.op, (op) =>
          op === 'is' || op === 'is not' ? { ...value, op } : value,
        ),
        Dropdown(h, {
          key: `${column.id}-values`,
          ariaLabel: `${column.header} values`,
          size: 'compact',
          shape: props.shape ?? 'rounded',
          reducedMotion: props.reducedMotion ?? 'user',
          closeOnClick: false,
          trigger:
            value.values.length === 0
              ? 'Choose values'
              : value.values.length === 1
                ? (options.find((option) => option.value === value.values[0])?.label ?? '')
                : `${value.values.length} items`,
          props: {
            open: model.filterOpen === `${column.id}-values`,
            disabled: props.disabled === true,
            items: options.map((option) => ({
              ...option,
              checked: value.values.includes(option.value),
            })),
          },
          onEmit: {
            Highlighted: () => undefined,
            RequestedQuery: () => undefined,
            Settled: () => undefined,
            RequestedOpen: () => Message.FilterOpen({ id: `${column.id}-values` }),
            RequestedClose: () => Message.FilterOpen({ id: null }),
            Picked: ({ value: picked, checked }) =>
              change({
                ...value,
                values: checked
                  ? [...new Set([...value.values, picked])]
                  : value.values.filter((item) => item !== picked),
              }),
          },
        }),
      ]
    }
  }
}
