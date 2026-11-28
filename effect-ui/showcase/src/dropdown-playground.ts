/* @license Adapted from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Dropdown, DropdownInline, DropdownSubmenu } from '@effect-ui-visuals/fluid/dropdown'
import { Schema } from 'effect'
import { menuLabelClass, menuSeparatorClass } from '../../fluid/native-menu'
import { Account, AppearanceItems, Themes, overlayIcon } from './dropdown-fixtures'
import { playgroundSelect, playgroundSwitch } from './overlay-playground-controls'
import { Appearance } from './preferences'
import { makePlaygroundPreset } from './playground-presets'
import { Examples } from './examples'

const Mode = Schema.Literals(['menu', 'inline'])
const Selection = Schema.Literals(['single', 'multiple', 'none'])
const Control = Schema.Literals(['mode', 'selection'])
const Setting = Schema.Literals([
  'search',
  'creatable',
  'icons',
  'groups',
  'disabledRow',
  'submenu',
])
const Controls = Schema.Struct({
  mode: Mode,
  selection: Selection,
  search: Schema.Boolean,
  creatable: Schema.Boolean,
  icons: Schema.Boolean,
  groups: Schema.Boolean,
  disabledRow: Schema.Boolean,
  submenu: Schema.Boolean,
})
const Defaults: typeof Controls.Type = {
  mode: 'menu',
  selection: 'single',
  search: false,
  creatable: false,
  icons: true,
  groups: false,
  disabledRow: false,
  submenu: true,
}
const preset = makePlaygroundPreset({
  family: 'dropdown',
  schema: Controls,
  defaults: Defaults,
  source: (
    config,
    appearance,
  ) => `import { Dropdown, DropdownInline, DropdownSubmenu } from '@effect-ui-visuals/fluid/dropdown'

// Settings fixture: icons=${config.icons}, groups=${config.groups}, disabled Privacy row=${config.disabledRow}.
// items/sections and optional leading SVG renderer are application-owned.
${
  config.mode === 'inline'
    ? `DropdownInline(h, {
  key: 'settings', ariaLabel: 'Settings', sections,
  shape: '${appearance.shape}', size: '${appearance.size}',
  ${config.icons ? 'leading,' : ''}
  onPicked: (label) => Message.Picked({ label }),
})`
    : `Dropdown(h, {
  key: 'settings', ariaLabel: 'Settings', trigger: 'Settings',
  shape: '${appearance.shape}', size: '${appearance.size}',
  closeOnClick: ${config.selection !== 'multiple'},
  ${config.icons ? 'leading,' : ''}
  props: { open: model.open, items${config.search ? ', query: model.query, filter: null' : ''} },
  ${config.search ? "search: { label: 'Search settings', placeholder: 'Search…', emptyText: 'No results' }," : ''}
  onEmit: {
    RequestedOpen: () => Message.Opened({ open: true }),
    RequestedClose: () => Message.Opened({ open: false }),
    RequestedQuery: Message.Queried,
    Picked: ({ value }) => Message.Picked({ label: value }),
    Highlighted: () => undefined, Settled: () => undefined,
  },
})`
}
// Selection mode: ${config.selection}. ${config.creatable ? 'Append a create-from-query item and handle it in Picked.' : ''}
${config.submenu && config.mode === 'menu' ? '// Compose DropdownSubmenu in renderRows using the parent parts; see Submenus example.' : ''}`,
})
const Message = UiSchema.TaggedEnum({
  Restored: { config: Controls },
  Opened: { open: Schema.Boolean },
  SubmenuOpened: { open: Schema.Boolean },
  ControlOpened: { control: Schema.NullOr(Control) },
  SelectedMode: { mode: Mode },
  SelectedSelection: { selection: Selection },
  Configured: { key: Setting, value: Schema.Boolean },
  Queried: { query: Schema.String },
  Picked: { label: Schema.String },
  Created: { label: Schema.String },
  Themed: { theme: Schema.String },
})
const createValue = '\u0000create'
const modeOptions = [
  { value: 'menu', label: 'Menu' },
  { value: 'inline', label: 'Inline panel' },
]
const selectionOptions = [
  { value: 'single', label: 'Single' },
  { value: 'multiple', label: 'Multiple' },
  { value: 'none', label: 'Actions' },
]
const flip = (values: ReadonlyArray<string>, label: string) =>
  values.includes(label) ? values.filter((value) => value !== label) : [...values, label]

export const DropdownPlayground = Html.component({
  name: 'Showcase.DropdownPlayground',
  props: Schema.Struct({ appearance: Appearance, withRail: Schema.optionalKey(Schema.Boolean) }),
  slots: ['desktopPreferences'],
  model: Schema.Struct({
    controls: Controls,
    control: Schema.NullOr(Control),
    open: Schema.Boolean,
    submenuOpen: Schema.Boolean,
    query: Schema.String,
    selected: Schema.String,
    picked: Schema.Array(Schema.String),
    created: Schema.Array(Schema.String),
    theme: Schema.String,
    last: Schema.String,
  }),
  message: Message,
}).make({
  init: () => ({
    controls: Defaults,
    control: null,
    open: false,
    submenuOpen: false,
    query: '',
    selected: 'Email',
    picked: ['Email', 'Notifications'],
    created: [],
    theme: 'System',
    last: '',
  }),
  update: {
    Restored: ($, { config }) =>
      $.evolve({ controls: config, open: false, control: null, submenuOpen: false, query: '' }),
    Opened: ($, { open }) => $.evolve({ open, submenuOpen: false }),
    SubmenuOpened: ($, { open }) => $.evolve({ submenuOpen: open }),
    ControlOpened: ($, { control }) => $.evolve({ control }),
    SelectedMode: ($, { mode }) =>
      $.evolve({
        controls: { ...$.model.controls, mode },
        open: false,
        submenuOpen: false,
        query: '',
        control: null,
      }),
    SelectedSelection: ($, { selection }) =>
      $.evolve({ controls: { ...$.model.controls, selection }, control: null }),
    Configured: ($, { key, value }) =>
      $.evolve({ controls: { ...$.model.controls, [key]: value }, submenuOpen: false, query: '' }),
    Queried: ($, { query }) => $.evolve({ query }),
    Picked: ($, { label }) => {
      const { selection } = $.model.controls
      return $.evolve({
        last: label,
        selected: selection === 'single' ? label : $.model.selected,
        picked: selection === 'multiple' ? flip($.model.picked, label) : $.model.picked,
        open: selection === 'multiple' && $.model.open,
      })
    },
    Created: ($, { label }) => {
      const { selection } = $.model.controls
      return $.evolve({
        created: [...$.model.created, label],
        query: '',
        selected: selection === 'single' ? label : $.model.selected,
        picked: selection === 'multiple' ? flip($.model.picked, label) : $.model.picked,
        open: selection === 'multiple' && $.model.open,
        last: label,
      })
    },
    Themed: ($, { theme }) => $.evolve({ theme, last: theme, open: false, submenuOpen: false }),
  },
  view: (h, model) => {
    const { appearance } = h.props
    const { shape, size } = appearance
    const { mode, selection, icons, disabledRow } = model.controls
    const search = mode === 'menu' && model.controls.search
    const grouped = !search && model.controls.groups
    const submenu = mode === 'menu' && model.controls.submenu
    const all = [...Account, ...AppearanceItems, ...model.created]
    const query = model.query.trim()
    const normalized = query.toLowerCase()
    const creatable =
      search &&
      model.controls.creatable &&
      query !== '' &&
      !all.some((label) => label.toLowerCase() === normalized)
    const matches = search ? all.filter((label) => label.toLowerCase().includes(normalized)) : all
    const rows = matches.map((label) => ({
      value: label,
      label,
      ...(selection !== 'none' && !(submenu && label === 'Theme')
        ? {
            checked:
              selection === 'single' ? label === model.selected : model.picked.includes(label),
          }
        : {}),
      ...(disabledRow && label === 'Privacy' ? { disabled: true } : {}),
    }))
    const displayRows = creatable
      ? [...rows, { value: createValue, label: `Create “${query}”` }]
      : rows
    const sections = [
      { label: 'Account', items: rows.filter(({ label }) => Account.includes(label)) },
      { label: 'Appearance', items: rows.filter(({ label }) => !Account.includes(label)) },
    ]
    const iconSize = size === 'compact' ? 14 : 16
    const leading = (item: { readonly label: string; readonly value: string }) =>
      icons
        ? overlayIcon(
            h,
            item.value === createValue || model.created.includes(item.value)
              ? 'Create'
              : item.label,
            iconSize,
          )
        : undefined
    const label =
      selection === 'single'
        ? model.selected || 'Choose'
        : selection === 'multiple'
          ? `Filters · ${model.picked.length}`
          : 'Open menu'
    const trailing = overlayIcon(h, 'Chevron', iconSize)
    const picked = (label: string) => Message.Picked({ label })
    const events = {
      RequestedOpen: () => Message.Opened({ open: true }),
      RequestedClose: () => Message.Opened({ open: false }),
      RequestedQuery: ({ query }: { readonly query: string }) => Message.Queried({ query }),
      Picked: ({ value }: { readonly value: string }) =>
        value === createValue ? Message.Created({ label: query }) : picked(value),
      Highlighted: () => undefined,
      Settled: () => undefined,
    }
    const preview =
      mode === 'inline'
        ? DropdownInline(h, {
            key: 'inline',
            ariaLabel: 'Settings',
            shape,
            size,
            sections: grouped ? sections : [{ items: rows }],
            leading,
            onPicked: picked,
          })
        : Dropdown(h, {
            key: 'menu',
            ariaLabel: label,
            trigger: label,
            size,
            shape,
            leading,
            closeOnClick: selection !== 'multiple',
            props: {
              open: model.open,
              items: displayRows,
              ...(search ? { query: model.query, filter: null } : {}),
            },
            ...(search
              ? {
                  search: {
                    label: 'Search settings',
                    placeholder: 'Search…',
                    emptyText: 'No results',
                  },
                }
              : {}),
            renderTrigger: (parts) =>
              parts.trigger({
                element: Button(h, {
                  variant: 'ghost',
                  shape,
                  buttonSize: size,
                  children: [label],
                  ...(trailing === undefined ? {} : { trailingIcon: trailing }),
                }),
              }),
            renderRows: (parts, renderRow) => {
              const render = (row: (typeof displayRows)[number]) =>
                !submenu || row.value !== 'Theme'
                  ? renderRow(row)
                  : DropdownSubmenu(h, {
                      key: 'theme',
                      parent: parts,
                      triggerLabel: 'Theme',
                      triggerValue: 'Theme',
                      triggerIcon: leading(row),
                      ariaLabel: 'Theme',
                      shape,
                      size,
                      leading,
                      props: {
                        open: model.submenuOpen,
                        items: Themes.map((label) => ({
                          label,
                          value: label,
                          checked: model.theme === label,
                        })),
                      },
                      kinds: { System: 'radio', Light: 'radio', Dark: 'radio' },
                      closeOnClick: true,
                      onEmit: {
                        ...events,
                        RequestedOpen: () => Message.SubmenuOpened({ open: true }),
                        RequestedClose: () => Message.SubmenuOpened({ open: false }),
                        Picked: ({ value }) => Message.Themed({ theme: value }),
                      },
                    })
              if (!grouped) return displayRows.map(render)
              return sections.flatMap((section, index) => [
                index > 0 && parts.separator(h.div).class(menuSeparatorClass),
                parts
                  .group({ element: h.div, group: section.label })
                  .class('flex flex-col gap-0.5')
                  .children(
                    parts
                      .groupLabel({ element: h.div, group: section.label })
                      .class(menuLabelClass({ size }))
                      .children(section.label),
                    section.items.map(render),
                  ),
              ])
            },
            onEmit: events,
          })
    const toggle = (
      key: typeof Setting.Type,
      label: string,
      disabled = false,
      checked = model.controls[key],
    ) =>
      playgroundSwitch(h, {
        appearance,
        id: 'dropdown-setting-' + key,
        label,
        checked,
        disabled,
        onChange: (value) => Message.Configured({ key, value }),
      })
    const controls = h.div
      .class('min-w-0')
      .onMount(
        preset
          .mount({ config: model.controls })
          .pipe(Mount.map((config) => Message.Restored({ config }))),
      )
      .children(
        preset.tools(h, model.controls, appearance),
        playgroundSelect(h, {
          appearance,
          label: 'Mode',
          value: mode,
          items: modeOptions,
          open: model.control === 'mode',
          onOpen: (open) => Message.ControlOpened({ control: open ? 'mode' : null }),
          onPick: (mode) => (Schema.is(Mode)(mode) ? Message.SelectedMode({ mode }) : undefined),
        }),
        playgroundSelect(h, {
          appearance,
          label: 'Selection',
          value: selection,
          items: selectionOptions,
          open: model.control === 'selection',
          onOpen: (open) => Message.ControlOpened({ control: open ? 'selection' : null }),
          onPick: (selection) =>
            Schema.is(Selection)(selection) ? Message.SelectedSelection({ selection }) : undefined,
        }),
        toggle('search', 'Search', mode === 'inline', search),
        toggle('creatable', 'Create from query', !search, search && model.controls.creatable),
        toggle('icons', 'Icons'),
        toggle('groups', 'Groups', search, grouped),
        toggle('disabledRow', 'Disabled row'),
        toggle('submenu', 'Submenu', mode === 'inline', submenu),
      )
    const previewPanel = h.div
      .class('flex min-h-32 min-w-0 flex-col items-center justify-center')
      .children(preview, h.output.class('sr-only').attr('aria-live', 'polite').children(model.last))
    if (h.props.withRail) {
      return Examples(h, {
        key: 'examples',
        props: { doc: 'dropdown', appearance },
        slots: {
          desktopPreferences: h.slots.desktopPreferences,
          playgroundPreview: previewPanel,
          playgroundControls: controls,
          playgroundSource: preset.source(h, model.controls, appearance),
        },
      })
    }
    return h.div
      .class(
        'grid w-full min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(10rem,0.75fr)]',
      )
      .children(
        previewPanel,
        h.div.class('border-t border-border/60 pt-2 xl:border-t-0').children(controls),
      )
  },
})
