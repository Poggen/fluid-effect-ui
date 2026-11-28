# Native Combobox and ContextMenu cohort

Built with Effect `4.1.6` and the [Preview 10 SDK pins](../../docs/effect-ui-migration.md#runtime-pins).

Import `Combobox` from `@effect-ui-visuals/fluid/combobox`, `ContextMenu` from `@effect-ui-visuals/fluid/context-menu` once package exports are assembled. Both return native Effect UI children. Give siblings unique `key`s. No Foldkit block, message constructor, composition binding, effects Layer, or global document observer remains.

Combobox parent owns native `props.open`, `props.value` (`string | readonly string[] | null`), and `props.inputValue`; supply all `props.items` as `{value,label,disabled?,group?}`. Map `RequestedOpen` / `RequestedClose` to open state, `Picked({value,reason})` to the entire selection, and `RequestedInputValue({inputValue,reason})` to query text. Forward or explicitly ignore `Highlighted` and `Settled`. Rejecting `Picked` preserves consumer selection. Native parts own filtering, active descendant, focus, keyboard selection, chips, dismissal, positioning and hidden form fields. The small `ComboboxChipFocus` scoped mount preserves Fluid's Delete/Backspace-on-chip return to the input and releases its key listener on unmount. Input Backspace remains native. `ComboboxHeadless` exposes alternate native anatomies; the styled field deliberately disallows `inputInPopup`, `inline`, `grid`, and `virtualized` at its prop boundary.

Set `props.clearOnEscape: false` when a closed picker should leave its value
and query intact and allow an ancestor Dialog to handle Escape. Escape still
closes the open list first and returns focus to the input. The default standalone
behavior clears the value and query when Escape reaches the closed picker.

Presentation accepts `size`, `shape`, `surface`, `reducedMotion`, `className`, `contentClassName`, `ariaLabel` (required), `invalid`, `error`, `clearable`, `variant`, `leading`, `renderIcon`, and `emptyText`. Native filter modes or precomputed `filteredItems` replace Foldkit callback filtering; consumer must produce new items/selection for creation. Keep an explicit `id` when associating external labels/errors. Styled wrapper retains Fluid field/chip/control typography, spacing, rings, shape and row classes. Import cohort `styles.css` and `native-menu.css`.

ContextMenu parent owns native `props.open` and checked item state. Map `RequestedOpen`, `RequestedClose`, `Picked`, `Highlighted`, `Settled`; there is no `RequestedQuery`. Supply `trigger` content and `ariaLabel`. `kinds` selects action/checkbox/radio row parts, matching Dropdown's styled contract. Native primitive provides pointer location, touch long press, ContextMenu key/Shift+F10, modal isolation, keyboard navigation and focus restoration. Its node scopes all resources.

## Verified locally

Production Vite build and full Fluid `tsrs` pass. Run:

```sh
bunx --no-install vite build --config effect-ui/fluid/combobox-browser-vite.config.ts
bunx --no-install vite preview --config effect-ui/fluid/combobox-browser-vite.config.ts
bun effect-ui/fluid/combobox-verify.mjs
```

The real Chromium browser verifies 17 observable assertions: keyboard active-descendant focus, model order including disabled entry/Enter rejection, multiple selection/chips, filtering/query reset, Escape, horizontal chip focus, Delete-to-input, empty-input Backspace, controlled selection rejection, clear, ContextMenu keyboard/end/action/Escape focus restoration and real right-click/action. Screenshots are under `.audit/effect-ui-migration/combobox-*.png`. Browser test is a local production fixture, not full showcase/browser-matrix proof.

## Remaining parity gaps

- Chip exit/FLIP and field-height springs, shared sliding row highlight/selection motion, and group heading markup have not been ported. Popup uses the shared native menu CSS transition. Still screenshots do not establish motion parity.
- Foldkit `createLabel`, `hideSelected`, `allSelectedText` and function filter/icon contracts are not silently emulated. Use explicit consumer `filteredItems`/items and render hooks; creation needs a deliberate consumer action contract.
- Native ContextMenu is modal, unlike the old dropdown-derived context observer. Old selector `filter` / `clickTarget` APIs and automatic editable-target native-menu exclusion are absent. Consumer must scope trigger content deliberately. Existing observation regression repros must remain in the baseline suite.
- Native chip keyboard direction supports RTL; touch/long press, browser form reset, IME, screen-reader output, inputInPopup, and teardown instrumented listener counts were not exercised by this fixture.
- No measured baseline/upstream pixel comparison or WebKit run was performed in this slice. Do not mark the all-pages parity matrix green on these 17 assertions alone.
