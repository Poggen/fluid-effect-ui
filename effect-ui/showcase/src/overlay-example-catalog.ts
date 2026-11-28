import type { DocExample } from './component-docs'

export const overlayExampleCatalog = {
  select: [
    { id: 'basic', title: 'Basic' },
    { id: 'variants', title: 'Variants' },
    { id: 'icons', title: 'With Icons' },
    { id: 'groups', title: 'Groups' },
    { id: 'scrollable', title: 'Scrollable List' },
    { id: 'error', title: 'Error State' },
    { id: 'disabled', title: 'Disabled' },
  ],
  dropdown: [
    { id: 'playground', title: 'Playground' },
    {
      id: 'basic',
      title: 'Basic',
      code: 'DropdownInline(h, { ariaLabel, sections: [{ items }], onPicked })',
    },
    {
      id: 'groups',
      title: 'Groups',
      code: 'DropdownInline(h, { ariaLabel, sections: [{ label: "Account", items }, { label: "Appearance", items: appearanceItems }], onPicked })',
    },
    {
      id: 'triggered',
      title: 'Triggered menu',
      code: 'Dropdown(h, { trigger, props: { open, items }, onEmit })',
    },
    {
      id: 'submenus',
      title: 'Submenus',
      code: 'DropdownSubmenu(h, { parent, triggerValue, triggerLabel, props: { open, items }, onEmit })',
    },
    {
      id: 'multiple',
      title: 'Multiple selection',
      code: 'Dropdown(h, { trigger, props: { open, items: checkedItems }, closeOnClick: false, onEmit })',
    },
    {
      id: 'search',
      title: 'Searchable menu',
      code: 'Dropdown(h, { trigger, search: { label: "Search languages" }, props: { open, query, items }, onEmit })',
    },
    {
      id: 'search-multiple',
      title: 'Searchable multiple selection',
      code: 'Dropdown(h, { trigger, search, closeOnClick: false, props: { open, query, items: checkedItems }, onEmit })',
    },
    {
      id: 'create',
      title: 'Create from the query',
      code: 'Dropdown(h, { trigger, search, props: { open, query, items: [...matches, createRow], filter: null }, closeOnClick: false, onEmit })',
    },
  ],
  'context-menu': [
    {
      id: 'basic',
      title: 'Usage',
      description: 'Right-click to open it at the pointer. Use Share to open a submenu.',
      code: 'ContextMenu(h, { trigger, props: { open, items }, renderRows, onEmit })',
    },
    {
      id: 'targets',
      title: 'Pick what opens it',
      description: 'Only the file rows open the menu. Gaps retain the browser context menu.',
      code: 'ContextMenu(h, { props: { open, items }, renderTrigger, onEmit })',
    },
    {
      id: 'keyboard',
      title: 'Keyboard',
      description:
        'Shift + F10 or the Menu key opens it on the focused element. Escape closes it and returns focus.',
      code: 'ContextMenu(h, { trigger, props: { open, items }, onEmit })',
    },
  ],
  dialog: [
    { id: 'basic', title: 'Basic' },
    {
      id: 'sizes',
      title: 'Sizes',
      description:
        '3 widths: sm for a confirmation, lg for a short form, xl for a layout of its own.',
    },
    { id: 'sidebar', title: 'With a sidebar' },
  ],
  tooltip: [
    { id: 'basic', title: 'Basic' },
    { id: 'placement', title: 'Placement' },
    { id: 'rich', title: 'Rich content' },
    { id: 'shortcut', title: 'Keyboard shortcut' },
    {
      id: 'group',
      title: 'Group',
      code: 'TooltipGroup(h, { key, render: (tooltip) => tools.map(tooltip) })',
    },
    {
      id: 'vertical-group',
      title: 'Vertical group',
      code: 'TooltipGroup(h, { key, className: "flex flex-col gap-1", render: (tooltip) => tools.map(tooltip) })',
    },
    {
      id: 'cursor',
      title: 'Follow cursor',
      code: 'Tooltip(h, { key, followCursor: "x", props: { open, side: "top" }, ...options })',
    },
    { id: 'delay', title: 'Delay' },
  ],
  sidebar: [
    { id: 'playground', title: 'Playground', layout: 'full' },
    { id: 'layout-sidebar', title: 'Layouts — Sidebar', layout: 'full' },
    { id: 'layout-floating', title: 'Layouts — Floating', layout: 'full' },
    { id: 'layout-inset', title: 'Layouts — Inset', layout: 'full' },
    { id: 'nesting', title: 'Nesting', layout: 'full' },
    { id: 'actions', title: 'Actions & badges', layout: 'full' },
    { id: 'basic', title: 'Header & footer', layout: 'full' },
    { id: 'header-vertical', title: 'Header & footer — Vertical stacking', layout: 'full' },
    { id: 'header-horizontal', title: 'Header & footer — Horizontal stacking', layout: 'full' },
    { id: 'callout-inlines', title: 'Callouts — Stacked inlines', layout: 'full' },
    { id: 'callout-banners', title: 'Callouts — Stacked banners', layout: 'full' },
    { id: 'inset', title: 'Resize, collapse & peek', layout: 'full' },
    { id: 'collapse-hover', title: 'Resize, collapse & peek — On hover', layout: 'full' },
    { id: 'collapse-click', title: 'Resize, collapse & peek — On click', layout: 'full' },
    { id: 'settings', title: 'Inside a dialog' },
    { id: 'icon-rail', title: 'No icon rail version?', layout: 'full' },
    { id: 'alignment', title: 'Functional and perfectly aligned', layout: 'full' },
  ],
  'scroll-area': [
    { id: 'basic', title: 'Vertical scrolling' },
    { id: 'horizontal', title: 'Horizontal scrolling' },
  ],
  'command-menu': [
    { id: 'playground', title: 'Playground' },
    { id: 'basic', title: 'Basic' },
    { id: 'details', title: 'Descriptions, shortcuts, disabled rows' },
    { id: 'suggestions', title: 'Suggestions' },
    {
      id: 'tabs',
      title: 'Tabs',
      description: 'Click a tab, or press the Left and Right arrow keys from the search field.',
      code: 'CommandMenu(h, { props: { id, items, query }, tabs: { value, items: tabs, onSelected }, ...options })',
    },
    {
      id: 'filters',
      title: 'Filters',
      description: 'Group or sort results using the controls below the search field.',
      code: 'CommandMenu(h, { ...options, header: CommandMenuFilters(h, { children: [typeSelect, sortSelect] }) })',
    },
    {
      id: 'dialog',
      title: 'Dialog and trigger shortcut',
      description:
        'Press ⌘P or Ctrl+P to open the first dialog. The second button has no shortcut. A choice or Escape closes either dialog.',
    },
    { id: 'footer', title: 'Footer hints' },
    {
      id: 'custom',
      title: 'Custom rows',
      description:
        'Customize the row label while retaining native selection, icons, and shortcut caps.',
      code: 'CommandMenu(h, { ...options, renderItemLabel: (item) => customLabel(h, item) })',
    },
  ],
} satisfies Readonly<Record<string, ReadonlyArray<DocExample>>>
