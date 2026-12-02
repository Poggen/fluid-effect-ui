# Native command search

Local entrypoints: `command-menu.ts` (`CommandMenu`, `CommandMenuFooter`,
`CommandMenuShortcut`, filter/row helpers) and `command-menu-dialog.ts`
(`CommandMenuDialog`). Effect UI pin `22128c656d2aa86ced33a2d28abe1e226de52bad`;
Effect 4.1.6. No component setup Layer. Use the application's native BrowserHost
and import Fluid styles in its Tailwind source closure.

`CommandMenu` composes the public UI SDK Command primitive through the pinned Effect adapter `3c13229` and core `0.1.0-beta.20`. It receives `props: {id, items, query, suggestions?, suggestionsLabel?}` and keeps the existing typed Combobox event contract. Store only `RequestedInputValue` with reason `input-change` as the command query. `Picked.value` requests an action; there is no retained selection. The SDK owns runtime highlight, keyboard/pointer action, scrolling and cleanup. Fluid keeps the caller's row filter/group/suggestion order and existing markup/motion. Explicit option ids keep the first enabled action announced in server HTML before the SDK parts bind. Parent owns query acceptance, clearing after close and close after selection. Inline open/close/settled callbacks remain unused.

Home/End remain native search-text caret keys, including with a nonempty query; ArrowUp/Down navigate the commands. The SDK skips disabled commands during arrow navigation, where the former inline Combobox could highlight them without activating them. Enter/click cannot run disabled commands. Item shortcut labels remain descriptive; no new global accelerators are installed. Input-group icons focus the search field on SDK press/click, rather than the previous mousedown phase.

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
The SDK owns highlight and skips disabled options. Its public Command policy consumes Escape with a nonempty standalone query and requests an empty query; the parent can accept or refuse that request. CommandMenuDialog supplies its typed Dialog RequestedClose mapping through the recipe's optional composition callback, so one noncomposing Escape dismisses the dialog while preserving the parent-owned query, and refusal stays authoritative. This callback is the sibling recipe's coordination point; no DOM retry, new close owner or SDK patch is involved. Full row virtualization,
replacement of a complete native option, and animated result height remain
absent. The dialog transition uses the native Dialog CSS presentation.

## UI SDK qualification

The local migration receipt under `.audit/wave-command` covers paired production Chromium/WebKit, normal/reduced motion, held-bundle SSR typing and exact input adoption, native caret Home/End, arrow navigation and focused scrolling, repeated actions with no retained selection, custom/default filtering, groups/suggestions, empty state, tab arrows, mouse focus, and unmount/remount. The unchanged dialog composition first failed typed-query Escape; the scoped declared-handler correction then qualified accepted/refused close, exact query preservation, one close request and trigger focus restoration. Existing 3 unit/SSR contracts remain unchanged. The SDK's disabled-navigation and standalone Escape policies above are explicit migration differences, not hidden compatibility listeners.
