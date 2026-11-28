/* @license Adapted from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Dropdown, DropdownInline, DropdownSubmenu } from '@effect-ui-visuals/fluid/dropdown'
import { Schema } from 'effect'
import { Appearance } from './preferences'
import {
  Account,
  AppearanceItems,
  Components,
  Folders,
  Labels,
  Languages,
  Statuses,
  Workspace,
  overlayIcon,
} from './dropdown-fixtures'

const Variant = Schema.Literals([
  'basic',
  'groups',
  'triggered',
  'submenus',
  'multiple',
  'search',
  'search-multiple',
  'create',
])
export const DropdownVariant = Variant
const Message = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Queried: { query: Schema.String },
  Picked: { value: Schema.String },
  Submenu: { value: Schema.NullOr(Schema.String) },
  Created: { label: Schema.String },
})
const setOf = (items: ReadonlyArray<string>, value: string) =>
  items.includes(value) ? items.filter((item) => item !== value) : [...items, value]
const multiSelect = (variant: typeof Variant.Type) =>
  variant === 'multiple' || variant === 'search-multiple' || variant === 'create'
const defaultSelected = (variant: typeof Variant.Type): ReadonlyArray<string> => {
  if (variant === 'basic' || variant === 'triggered') return ['Teamspaces']
  if (variant === 'multiple') return Statuses.slice(0, 3)
  if (variant === 'search') return ['Auto detect']
  if (variant === 'search-multiple') return ['Bug', 'Design']
  if (variant === 'create') return ['Button', 'Combobox']
  return []
}
const searchLabels = {
  search: ['Search languages', 'No languages found'],
  'search-multiple': ['Search labels', 'No labels found'],
  create: ['Search components', 'No components found'],
} as const

export const DropdownSpecimen = Html.component({
  name: 'Showcase.DropdownSpecimen',
  props: Schema.Struct({ appearance: Appearance, variant: Variant }),
  model: Schema.Struct({
    open: Schema.Boolean,
    submenu: Schema.NullOr(Schema.String),
    query: Schema.String,
    selected: Schema.Array(Schema.String),
    created: Schema.Array(Schema.String),
    last: Schema.String,
  }),
  message: Message,
}).make({
  init: ({ props }) => ({
    open: false,
    submenu: null,
    query: '',
    selected: defaultSelected(props.variant),
    created: [],
    last: '',
  }),
  update: {
    Opened: ($, { open }) => (open ? $.evolve({ open }) : $.evolve({ open, submenu: null })),
    Queried: ($, { query }) => $.evolve({ query }),
    Submenu: ($, { value }) => $.evolve({ submenu: value }),
    Picked: ($, { value }) => {
      const multiple = multiSelect($.props.variant)
      const selected = multiple
        ? setOf($.model.selected, value)
        : $.props.variant === 'basic' && $.model.selected.includes(value)
          ? []
          : [value]
      return $.evolve({
        selected,
        open: multiple && $.model.open,
        submenu: null,
        last: value,
      })
    },
    Created: ($, { label }) =>
      $.evolve({
        selected: [...$.model.selected, label],
        created: [...$.model.created, label],
        query: '',
        last: label,
      }),
  },
  view: (h, model) => {
    const { variant, appearance } = h.props
    const { shape, size } = appearance
    const iconSize = size === 'compact' ? 14 : 16
    const leading = ({ label }: { label: string }) => overlayIcon(h, label, iconSize)
    const teamspaces = Workspace.map((label) => ({
      label,
      value: label,
      checked: model.selected.includes(label),
    }))
    const picked = (value: string) => Message.Picked({ value })
    if (variant === 'basic' || variant === 'groups')
      return DropdownInline(h, {
        key: variant,
        size,
        shape,
        ariaLabel: variant === 'basic' ? 'Workspace views' : 'Settings',
        sections:
          variant === 'basic'
            ? [{ items: teamspaces }]
            : [
                { label: 'Account', items: Account.map((label) => ({ label, value: label })) },
                {
                  label: 'Appearance',
                  items: AppearanceItems.map((label) => ({ label, value: label })),
                },
              ],
        leading,
        onPicked: picked,
      })
    const searchable = variant === 'search' || variant === 'search-multiple' || variant === 'create'
    const available =
      variant === 'search'
        ? Languages
        : variant === 'search-multiple'
          ? Labels
          : variant === 'create'
            ? [...Components, ...model.created]
            : variant === 'multiple'
              ? Statuses
              : variant === 'submenus'
                ? ['Move to', 'Share', 'Rename']
                : Workspace
    const query = model.query.trim()
    const filtered = searchable
      ? available.filter((label) => label.toLowerCase().includes(model.query.toLowerCase()))
      : available
    const create =
      variant === 'create' &&
      query !== '' &&
      !available.some((label) => label.toLowerCase() === query.toLowerCase())
    const entries = filtered.map((label) => ({
      label,
      value: label,
      ...(variant !== 'submenus' ? { checked: model.selected.includes(label) } : {}),
    }))
    const createKey = '\u0000create'
    const items = create ? [...entries, { value: createKey, label: `Create “${query}”` }] : entries
    const name =
      variant === 'submenus'
        ? 'Q3 report.pdf'
        : variant === 'multiple'
          ? 'Status'
          : variant === 'search'
            ? (model.selected[0] ?? 'Auto detect')
            : variant === 'search-multiple'
              ? `Labels · ${model.selected.length}`
              : variant === 'create'
                ? `Components · ${model.selected.length}`
                : 'Open menu'
    const chevron = overlayIcon(h, 'Chevron', iconSize)
    const description = variant === 'triggered' ? 'Workspace menu' : name
    const multiple = multiSelect(variant)
    const handlers = {
      RequestedOpen: () => Message.Opened({ open: true }),
      RequestedClose: () => Message.Opened({ open: false }),
      RequestedQuery: ({ query }: { query: string }) => Message.Queried({ query }),
      Picked: ({ value }: { value: string }) =>
        value === createKey ? Message.Created({ label: query }) : picked(value),
      Highlighted: () => undefined,
      Settled: () => undefined,
    }
    return h.div.class('flex flex-col items-center gap-2').children(
      Dropdown(h, {
        key: 'dropdown-' + variant,
        ariaLabel: description,
        trigger: name,
        size,
        shape,
        closeOnClick: !multiple,
        props: {
          items,
          open: model.open,
          ...(searchable ? { query: model.query, filter: null } : {}),
        },
        ...(searchable
          ? {
              search: {
                label: searchLabels[variant][0],
                emptyText: searchLabels[variant][1],
              },
            }
          : {}),
        renderTrigger: (parts) =>
          parts.trigger({
            element: Button(h, {
              buttonSize: size,
              shape,
              variant: 'ghost',
              ariaLabel: description,
              children: [name],
              ...(variant === 'search' && chevron !== undefined ? { trailingIcon: chevron } : {}),
            }),
          }),
        leading: (item) =>
          overlayIcon(h, item.value === createKey ? 'Create' : item.label, iconSize),
        ...(variant === 'submenus'
          ? {
              renderRows: (parts, row) =>
                items.map((item) => {
                  if (item.value !== 'Move to' && item.value !== 'Share') return row(item)
                  const targets = item.value === 'Move to' ? Folders : ['Copy link', 'Email']
                  return DropdownSubmenu(h, {
                    key: item.value,
                    parent: parts,
                    ariaLabel: item.label,
                    triggerValue: item.value,
                    triggerLabel: item.label,
                    triggerIcon: leading(item),
                    size,
                    shape,
                    contentClassName: 'w-48',
                    leading,
                    props: {
                      open: model.submenu === item.value,
                      items: targets.map((label) => ({ label, value: label })),
                    },
                    onEmit: {
                      ...handlers,
                      RequestedOpen: () => Message.Submenu({ value: item.value }),
                      RequestedClose: () => Message.Submenu({ value: null }),
                    },
                  })
                }),
            }
          : {}),
        onEmit: handlers,
      }),
      h.output
        .attr('aria-live', 'polite')
        .class('text-xs text-muted-foreground')
        .children(model.last),
    )
  },
})
