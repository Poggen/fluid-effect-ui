/* @license Adapted from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import {
  CommandMenu,
  CommandMenuFilters,
  CommandMenuFooter,
  CommandMenuShortcut,
  type CommandMenuItem,
  type CommandMenuOptions,
} from '@effect-ui-visuals/fluid/command-menu'
import { CommandMenuDialog } from '@effect-ui-visuals/fluid/command-menu-dialog'
import { Elevated } from '@effect-ui-visuals/fluid/elevated'
import { Select } from '@effect-ui-visuals/fluid/select'
import { shapeMap } from '../../fluid/lib/shape'
import { Effect, Schema } from 'effect'
import { Appearance } from './preferences'
import { makePlaygroundPreset } from './playground-presets'
import { Examples } from './examples'
import { overlayIcon } from './dropdown-fixtures'
import { playgroundSelect, playgroundSwitch } from './overlay-playground-controls'

import { commandItems as items } from './command-fixtures'

const groups = ['Actions', 'Go to', 'Help'].map((group) => ({ value: group, label: group }))
const tabs = [{ value: 'all', label: 'All' }, ...groups]
const filters = {
  type: [{ value: 'all', label: 'All types' }, ...groups],
  sort: [
    { value: 'default', label: 'Default order' },
    { value: 'az', label: 'A to Z' },
  ],
}
const suggestions = ['calendar', 'new-file', 'settings']
const plain: ReadonlyArray<CommandMenuItem> = items.map(({ value, label, group, disabled }) => ({
  value,
  label,
  ...(group ? { group } : {}),
  ...(disabled ? { disabled } : {}),
}))
const Variant = Schema.Literals([
  'gallery',
  'playground',
  'basic',
  'details',
  'suggestions',
  'tabs',
  'filters',
  'dialog',
  'footer',
  'custom',
])
export const CommandVariant = Variant
const Filter = Schema.Literals(['type', 'sort', 'shortcut'])
const Shortcut = Schema.Literals(['mod+k', 'mod+j', 'mod+p', 'mod+/'])
const switches = [
  { key: 'descriptions', label: 'Descriptions' },
  { key: 'shortcuts', label: 'Shortcut caps' },
  { key: 'suggestions', label: 'Suggestions first' },
  { key: 'tabs', label: 'Tabs' },
  { key: 'filters', label: 'Filters' },
  { key: 'footer', label: 'Footer hints' },
] as const
const Setting = Schema.Literals([
  'descriptions',
  'shortcuts',
  'suggestions',
  'tabs',
  'filters',
  'footer',
])
const Controls = Schema.Struct({
  descriptions: Schema.Boolean,
  shortcuts: Schema.Boolean,
  suggestions: Schema.Boolean,
  tabs: Schema.Boolean,
  filters: Schema.Boolean,
  footer: Schema.Boolean,
})
const shortcutChoices = [
  { value: 'mod+k', label: 'Mod+K' },
  { value: 'mod+j', label: 'Mod+J' },
  { value: 'mod+p', label: 'Mod+P' },
  { value: 'mod+/', label: 'Mod+/' },
]
const displayItems = (controls: typeof Controls.Type): ReadonlyArray<CommandMenuItem> =>
  items.map(({ description, shortcut, ...item }) => ({
    ...item,
    ...(controls.descriptions && description ? { description } : {}),
    ...(controls.shortcuts && shortcut ? { shortcut } : {}),
  }))

const PresetConfig = Schema.Struct({ controls: Controls, shortcut: Shortcut })
const preset = makePlaygroundPreset({
  family: 'command-menu',
  schema: PresetConfig,
  defaults: {
    shortcut: 'mod+k',
    controls: {
      descriptions: true,
      shortcuts: true,
      suggestions: true,
      tabs: true,
      filters: false,
      footer: true,
    },
  },
  source: (
    config,
    appearance,
  ) => `import { CommandMenu, CommandMenuFilters, CommandMenuFooter } from '@effect-ui-visuals/fluid/command-menu'
import { CommandMenuDialog } from '@effect-ui-visuals/fluid/command-menu-dialog'

// sourceItems are your command fixtures. Parent owns query, tab, filters and open state.
const items = sourceItems.map(({ description, shortcut, ...item }) => ({
  ...item, ${config.controls.descriptions ? 'description,' : ''} ${config.controls.shortcuts ? 'shortcut,' : ''}
}))
const menu = {
  key: 'commands', ariaLabel: 'Available commands',
  shape: ${JSON.stringify(appearance.shape)}, size: ${JSON.stringify(appearance.size)},
  placeholder: 'Type a command or search…', emptyText: 'No results.',
  props: { id: 'commands', query: model.query, items${config.controls.suggestions ? ', suggestions' : ''} },
  ${config.controls.tabs ? 'tabs: { value: model.tab, items: tabs, onSelected: (value) => Message.Tabbed({ value }) },' : ''}
  ${config.controls.filters ? 'header: CommandMenuFilters(h, { children: filterControls }),' : ''}
  ${config.controls.footer ? `footer: (activeItem) => CommandMenuFooter(h, { size: '${appearance.size}', activeItem, withTabs: ${config.controls.tabs} }),` : ''}
  onEmit: {
    RequestedInputValue: ({ inputValue, reason }) => reason === 'input-change' ? Message.Queried({ query: inputValue }) : undefined,
    Picked: ({ value }) => typeof value === 'string' ? Message.Picked({ value }) : undefined,
    RequestedOpen: () => undefined, RequestedClose: () => undefined,
    Highlighted: () => undefined, Settled: () => undefined,
  },
}
CommandMenu(h, menu)
CommandMenuDialog(h, {
  key: 'command-dialog', title: 'Run a command', menu,
  props: { open: model.open }, shortcut: ${JSON.stringify(config.shortcut)},
  shortcutScopeId: 'command-preview',
  onShortcut: (open) => Message.Opened({ value: open ? 'shortcut' : null }),
  onEmit: { RequestedOpen: () => Message.Opened({ value: 'shortcut' }), RequestedClose: () => Message.Opened({ value: null }), Settled: () => undefined },
})`,
})
const Message = UiSchema.TaggedEnum({
  PlatformRead: { mac: Schema.Boolean },
  Restored: { config: PresetConfig },
  Queried: { query: Schema.String },
  Picked: { value: Schema.String },
  Opened: { value: Schema.NullOr(Schema.Literals(['shortcut', 'plain'])) },
  Tabbed: { value: Schema.String },
  FilterOpened: { filter: Schema.NullOr(Filter) },
  Filtered: { filter: Schema.Literals(['type', 'sort']), value: Schema.String },
  Configured: { key: Setting, value: Schema.Boolean },
  ShortcutChanged: { shortcut: Shortcut },
})

const ReadCommandPlatform = Mount.make('Showcase/CommandPlatform', {}, (node: HTMLDivElement) =>
  Effect.sync(() => {
    const navigator = node.ownerDocument.defaultView?.navigator
    const platform = navigator && 'userAgentData' in navigator ? navigator.userAgentData : undefined
    const uaPlatform =
      typeof platform === 'object' &&
      platform !== null &&
      'platform' in platform &&
      typeof platform.platform === 'string'
        ? platform.platform
        : navigator?.platform
    return Message.PlatformRead({ mac: /mac|iphone|ipad|ipod/i.test(uaPlatform ?? '') })
  }),
)

export const CommandSpecimen = Html.component({
  name: 'Showcase.CommandSpecimen',
  props: Schema.Struct({
    appearance: Appearance,
    variant: Variant,
    withRail: Schema.optionalKey(Schema.Boolean),
  }),
  slots: ['desktopPreferences'],
  model: Schema.Struct({
    mac: Schema.Boolean,
    query: Schema.String,
    selected: Schema.String,
    dialog: Schema.NullOr(Schema.Literals(['shortcut', 'plain'])),
    tab: Schema.String,
    type: Schema.String,
    sort: Schema.String,
    openFilter: Schema.NullOr(Filter),
    shortcut: Shortcut,
    controls: Controls,
  }),
  message: Message,
}).make({
  init: () => ({
    mac: true,
    query: '',
    selected: '',
    dialog: null,
    tab: 'all',
    type: 'all',
    sort: 'default',
    openFilter: null,
    shortcut: 'mod+k',
    controls: {
      descriptions: true,
      shortcuts: true,
      suggestions: true,
      tabs: true,
      filters: false,
      footer: true,
    },
  }),
  update: {
    PlatformRead: ($, { mac }) => $.evolve({ mac }),
    Restored: ($, { config }) => $.evolve({ ...config, dialog: null, openFilter: null, query: '' }),
    Queried: ($, { query }) => $.evolve({ query }),
    Picked: ($, { value }) => $.evolve({ selected: value, dialog: null }),
    Opened: ($, { value }) => $.evolve({ dialog: value, query: '' }),
    Tabbed: ($, { value }) => $.evolve({ tab: value }),
    FilterOpened: ($, { filter }) => $.evolve({ openFilter: filter }),
    Filtered: ($, { filter, value }) => $.evolve({ [filter]: value, openFilter: null }),
    Configured: ($, { key, value }) =>
      $.evolve({ controls: { ...$.model.controls, [key]: value } }),
    ShortcutChanged: ($, { shortcut }) => $.evolve({ shortcut, openFilter: null }),
  },
  view: (h, { mac, query, selected, dialog, tab, type, sort, openFilter, shortcut, controls }) => {
    const config = { controls, shortcut }
    const { appearance, variant } = h.props
    const { shape, size } = appearance
    const playground = variant === 'playground'
    const gallery = variant === 'gallery'
    const withTabs = variant === 'tabs' || variant === 'footer' || (playground && controls.tabs)
    const withFilters = variant === 'filters' || (playground && controls.filters)
    const withFooter = variant === 'footer' || (playground && controls.footer)
    const withSuggestions =
      gallery ||
      variant === 'footer' ||
      variant === 'suggestions' ||
      (playground && controls.suggestions)
    const allItems: ReadonlyArray<CommandMenuItem> =
      variant === 'basic' ? plain : playground ? displayItems(controls) : items
    const filtered = allItems.filter(
      (item) =>
        (!withTabs || tab === 'all' || item.group === tab) &&
        (!withFilters || type === 'all' || item.group === type),
    )
    const rows =
      withFilters && sort === 'az'
        ? filtered.toSorted((a, b) => a.label.localeCompare(b.label))
        : filtered
    const id = 'commands-' + variant
    const filterControl = (filter: 'type' | 'sort', label: string, value: string) =>
      Select(h, {
        key: filter,
        size: 'compact',
        shape,
        ariaLabel: label,
        variant: 'borderless',
        triggerClassName: 'min-w-0',
        props: { value, open: openFilter === filter, items: filters[filter] },
        onEmit: {
          RequestedOpen: () => Message.FilterOpened({ filter }),
          RequestedClose: () => Message.FilterOpened({ filter: null }),
          Picked: ({ value }) =>
            typeof value === 'string' ? Message.Filtered({ filter, value }) : undefined,
          Settled: () => undefined,
        },
      })
    const menu: CommandMenuOptions<typeof Message.Type> = {
      key: id,
      props: {
        id,
        query,
        items: rows,
        ...(withSuggestions ? { suggestions } : {}),
        ...(variant === 'suggestions' ? { suggestionsLabel: 'Recent' } : {}),
      },
      shape,
      size,
      mac,
      ariaLabel: 'Available commands',
      placeholder: 'Type a command or search…',
      emptyText: 'No results.',
      ...(withFilters
        ? {
            header: CommandMenuFilters(h, {
              inTabs: withTabs,
              children: [filterControl('type', 'Type', type), filterControl('sort', 'Sort', sort)],
            }),
          }
        : {}),
      ...(withTabs
        ? { tabs: { value: tab, items: tabs, onSelected: (value) => Message.Tabbed({ value }) } }
        : {}),
      ...(withFooter
        ? { footer: (activeItem) => CommandMenuFooter(h, { size, mac, activeItem, withTabs }) }
        : {}),
      renderIcon: ({ value }) => {
        const icon = items.find((item) => item.value === value)?.icon ?? 'plus'
        return h.span
          .class('inline-flex shrink-0')
          .children(overlayIcon(h, icon, size === 'compact' ? 14 : 16))
      },
      ...(variant === 'custom'
        ? {
            renderItemLabel: (item) =>
              h.span
                .class('flex min-w-0 flex-1 items-baseline gap-2')
                .children(
                  h.span
                    .class('truncate [text-box:trim-both_cap_alphabetic] py-1 -my-1')
                    .children(item.label),
                  h.span
                    .class(
                      'truncate text-muted-foreground [text-box:trim-both_cap_alphabetic] py-1 -my-1',
                    )
                    .children(item.group),
                ),
          }
        : {}),
      onEmit: {
        RequestedInputValue: ({ inputValue, reason }) =>
          reason === 'input-change' ? Message.Queried({ query: inputValue }) : undefined,
        Picked: ({ value }) => (typeof value === 'string' ? Message.Picked({ value }) : undefined),
        RequestedOpen: () => undefined,
        RequestedClose: () => undefined,
        Highlighted: () => undefined,
        Settled: () => undefined,
      },
    }
    const dialogTrigger = (kind: 'shortcut' | 'plain') => {
      const combination = playground ? shortcut : 'mod+p'
      return CommandMenuDialog(h, {
        key: kind,
        props: { open: dialog === kind },
        title: 'Run a command',
        shortcut: kind === 'shortcut' ? combination : null,
        ...(playground ? { shortcutScopeId: id + '-preview' } : {}),
        ...(kind === 'shortcut'
          ? { onShortcut: (open: boolean) => Message.Opened({ value: open ? kind : null }) }
          : {}),
        triggerButton:
          kind === 'shortcut'
            ? {
                variant: 'secondary',
                className: 'pr-3',
                ariaLabel: playground ? 'Open as a dialog' : 'Open command menu',
                children: [
                  playground ? 'Open as a dialog' : 'Open',
                  CommandMenuShortcut(h, { keys: combination, mac, className: 'ml-1' }),
                ],
              }
            : { variant: 'ghost', children: ['Open, no shortcut'] },
        onEmit: {
          RequestedOpen: () => Message.Opened({ value: kind }),
          RequestedClose: () => Message.Opened({ value: null }),
          Settled: () => undefined,
        },
        menu: {
          ...menu,
          ...(playground && withFooter
            ? {
                footer: (activeItem: CommandMenuItem | undefined) =>
                  CommandMenuFooter(h, { size, mac, activeItem, withTabs, inDialog: true }),
              }
            : {}),
          key: id + '-' + kind,
          props: {
            ...menu.props,
            id: id + '-' + kind,
            ...(!playground && kind === 'shortcut' ? { suggestions } : {}),
          },
        },
      })
    }
    const panel = Elevated(h, {
      offset: 2,
      shadowLevel: 3,
      shape,
      size,
      className:
        'flex w-full min-w-0 flex-col overflow-hidden ' +
        shapeMap[shape].container +
        (gallery ? ' max-h-[440px]' : playground ? ' max-h-[400px]' : ' max-h-[360px]'),
      children: () => [CommandMenu(h, menu)],
    })
    const preview = playground
      ? h.div
          .id(id + '-preview')
          .class('flex w-full min-w-0 flex-col items-center gap-4')
          .children(panel, dialogTrigger('shortcut'))
      : variant === 'dialog'
        ? h.div
            .class('flex flex-wrap items-center gap-3')
            .children(dialogTrigger('shortcut'), dialogTrigger('plain'))
        : panel
    const railControls = h.div
      .class('min-w-0')
      .onMount(preset.mount({ config }).pipe(Mount.map((config) => Message.Restored({ config }))))
      .children(
        preset.tools(h, config, appearance),
        playgroundSelect(h, {
          appearance,
          label: 'Trigger shortcut',
          value: shortcut,
          open: openFilter === 'shortcut',
          items: shortcutChoices,
          onOpen: (open) => Message.FilterOpened({ filter: open ? 'shortcut' : null }),
          onPick: (shortcut) =>
            Schema.is(Shortcut)(shortcut) ? Message.ShortcutChanged({ shortcut }) : undefined,
        }),
        h.p
          .class('my-2 text-site-caption text-muted-foreground')
          .children('Fires while the preview has focus.'),
        switches.map(({ key, label }) =>
          playgroundSwitch(h, {
            appearance,
            id: 'command-setting-' + key,
            label,
            checked: controls[key],
            onChange: (value) => Message.Configured({ key, value }),
          }),
        ),
      )
    const previewPanel = h.div
      .onMount(ReadCommandPlatform({}))
      .class(
        'flex w-full min-w-0 flex-col items-center ' +
          (playground ? 'max-w-[560px]' : 'max-w-[520px]'),
      )
      .children(
        preview,
        h.output
          .attr('aria-live', 'polite')
          .class('sr-only')
          .children(
            selected ? 'Ran “' + items.find((item) => item.value === selected)?.label + '”' : '',
          ),
      )
    if (playground && h.props.withRail) {
      return Examples(h, {
        key: 'examples',
        props: { doc: 'command-menu', appearance },
        slots: {
          desktopPreferences: h.slots.desktopPreferences,
          playgroundPreview: previewPanel,
          playgroundControls: railControls,
          playgroundSource: preset.source(h, config, appearance),
        },
      })
    }
    return playground
      ? h.div
          .class('grid w-full min-w-0 gap-4 xl:grid-cols-[minmax(0,1fr)_minmax(10rem,0.6fr)]')
          .children(
            previewPanel,
            h.div.class('border-t border-border/60 pt-2 xl:border-t-0').children(railControls),
          )
      : previewPanel
  },
})
