# Native command search

Local entrypoints: `command-menu.ts` (`CommandMenu`, `CommandMenuFooter`,
`CommandMenuShortcut`, filter/row helpers) and `command-menu-dialog.ts`
(`CommandMenuDialog`). Effect UI pin `22128c656d2aa86ced33a2d28abe1e226de52bad`;
Effect 4.1.6. No component setup Layer. Use the application's native BrowserHost
and import Fluid styles in its Tailwind source closure.

`CommandMenu` owns native Combobox behavior, receives `props: {id, items, query,
suggestions?, suggestionsLabel?}`, and emits native Combobox events. Store only
`RequestedInputValue` with reason `input-change` as the command query; native
Combobox also requests picked-label resets, which are field behavior rather than
command search. `Picked.value` is the requested string action; map it to the item
with that value, then run application action/navigation. There is no retained
selection. Until the native combobox highlights a row, the first enabled action
is announced as active and Enter requests that action. Ignore
`RequestedOpen`/`RequestedClose` for the inline list. Parent
owns query acceptance, clearing after close, and close after selection.

`CommandMenuDialog` takes controlled native Dialog `props` and `onEmit`, plus
`title`, optional description, `trigger` or Fluid `triggerButton` options, and `menu` containing the above options.
Accept/refuse Dialog RequestedOpen/RequestedClose explicitly. Optional
`onShortcut(open)` maps a request into the parent; this enables default `mod+k`.
`shortcut: null` disables it; `shortcutScopeId` limits closed instances by focused
scope. An already-open peer wins, otherwise the last registered eligible peer.
Shortcut listeners and peer registration retire with the native mount scope.
No global singleton Layer or app-local copy is required.

Menus expose renderIcon/renderItemLabel, custom filter, header/footer, compact
and default density, shape, and reduced motion. `footer` can be a function of
the active item. Pass controlled `tabs: { value, items, onSelected }` to render native Tabs with Left/Right arrows in the search field. Derive the command items from the active tab in the parent. `CommandMenuFilters` arranges shared Fluid Select or Button controls below the input, or at the end of the tab row with `inTabs: true`. `CommandMenuFooter` supports `withTabs` and preserves action/hint/keycap anatomy;
shortcuts support the checked source aliases and Mac/non-Mac display. Keyboard
shortcut labels are descriptive: item-specific shortcuts do not run commands.

## Evidence and limits

Production probe: `command-menu-browser.html`; build with
`bunx --no-install vite build --config effect-ui/fluid/command-menu-browser-vite.config.ts`,
preview using that config (port 5472), then `node effect-ui/fluid/command-menu-verify.mjs`.
Receipts under `.audit/effect-ui-migration/command-menu-*`: 18 passing production
Chromium assertions; screenshot; strict tsrs report. Unit/SSR command:
`bun test effect-ui/fluid/command-menu.test.ts` (3 pass, 11 expectations).
Measured default input 48px, row 36px, list padding/gap 4px; compact SSR uses
40px input/28px row. Production checks cover keyboard selection, disabled action
guard, description filtering, groups, empty state, outside/Escape dismissal,
focus restoration/trapping, controlled refusal, global shortcut toggle and
forced reduced motion. No upstream screenshot/pixel parity or WebKit claim.

The showcase exercises controlled tabs and filters, customized item labels,
action-aware footer hints, and keyboard and pointer access to dialog triggers.
The scoped list mount animates one shared highlight for the active option.
Native Combobox permits arrow-key highlighting of disabled options (Enter cannot
activate them). When the pointer leaves a row and native highlight clears, the
first enabled command becomes active again. Full row virtualization,
replacement of a complete native option, and animated result height remain
absent. The dialog transition uses the native Dialog CSS presentation.
