# Native DataTable contract

Local Effect UI cohort; not a published replacement for the full Foldkit spreadsheet.

`DataTable` from `./data-table.js` is an `Html.component`. Call it as
`DataTable(h, { key, props, onEmit })`. Import Fluid `styles.css` and
`data-table.css`, and include this directory in Tailwind's source scan.
No extra application Layer or detached runtime is required. Its native Select,
Menu and Checkbox children mount under the caller's Effect UI host scope.

Pinned cohort: `@effect/ui` and `@effect/ui-kit` at
`22128c656d2aa86ced33a2d28abe1e226de52bad` (`pkg.pr.new` short pin `22128c6`),
with Effect `4.1.6`. The actual installed Menu and Select source determines
keyboard, focus, positioning, and outside-dismiss behavior.

## Ownership and migration

The caller owns `rows`, `columns`, `filters`, `sorting`, `selectedIds`, `search`
and `pageIndex`. Optional controlled collections default to empty. The child
owns open menus, the hovered row, and filter-chip visibility. `restore:false`
prevents those transient values from surviving an unmount. Use a different
component key when replacing a dataset and wanting a fresh interaction owner.

Handle these complete, typed proposals in `onEmit`:

| Event                | Payload           | Accept by updating  |
| -------------------- | ----------------- | ------------------- |
| `FiltersRequested`   | `filters`         | `props.filters`     |
| `SortingRequested`   | `sorting`         | `props.sorting`     |
| `SelectionRequested` | `selectedIds`     | `props.selectedIds` |
| `SearchRequested`    | `search`          | `props.search`      |
| `PageRequested`      | `pageIndex`       | `props.pageIndex`   |
| `RowActionRequested` | `rowId`, `action` | application action  |

Requests can be rejected. The native checkboxes remain controlled, including
mixed page-selection state. A filter/search acceptance should also reset the
caller's page index to zero; the fixture demonstrates that policy. Selection
across pages is retained; the header checkbox selects only the current page.

Rows retain the `{ id, values }` shape and stable keys. Values support strings,
finite numbers, booleans, null and string arrays. Columns retain `id`, `header`,
`width`, `sortable`, and `filter`; use `pin: 'left' | 'right'` on each column.
Filter options are `column.options` rather than `column.editor.options`.
Filter objects are explicit discriminated values: text requires `query` and
`op`, date requires `op`, `from`, and `to`, options requires `values` and `op`.
Legacy bare-string filters need conversion. `Filters`, `Sorting`, row/column,
value and props schemas are exported for parent message/model definitions.

`rowActions` is an array of `{ value, label }`; actions report the stable row id.
The pinned Menu only accepts a div for `contextTrigger`. Native context surfaces
therefore fill data cells within semantic table cells; the first data cell is
keyboard-focusable and supports Shift+F10/ContextMenu. Action buttons also open
the same shared menu. Native context menus are always modal at this pin, even
with `modal:false`: outside content is temporarily hidden from assistive
technology and its first pointer press dismisses the menu. This is different
from the nonmodal column menus and Add filter Select. Escape restores the
context cell's focus. No global listener or dependency patch was added.

The pinned native Select retains hidden popup DOM after close. Consumers/tests
must check visibility and `aria-expanded`, rather than requiring DOM removal.

## Implemented and measured

Production fixture: `data-table-browser/`. Chromium and WebKit exercise combined
number/date/text/options filters, Add filter mouse/outside and Enter/Escape,
column-menu outside dismissal, sort requests/aria-sort, checkable selection,
rejected checkbox proposals, search, pagination, loading/empty/disabled states,
and cleanup while a Select is open.

The sticky regression checks horizontal scrolling plus all cells in the hovered
row: all eight hover layers have opacity above 0.95 and the same top and height
as the row (less than 1px tolerance), including four sticky layers. Covering the
cell's 1px bottom border is necessary to preserve full row-height coverage.
Reduced-motion transitions measure `0s` in both engines. Data cells and pinned
layers share the same `is-active` row owner; CSS opacity transitions are 80ms.
These are behavior and geometry receipts, not a pixel-perfect upstream claim.

Run from repository root:

```sh
bunx effect-tsrs diagnostics --project effect-ui/fluid/tsconfig.json --strict --type-check
bunx vite build effect-ui/fluid/data-table-browser
bunx vite preview effect-ui/fluid/data-table-browser --host 127.0.0.1 --port 4189 --strictPort
# In a separate command session:
bunx --no-install playwright test --config effect-ui/fluid/data-table-browser/playwright.config.mjs
```

## Remaining full-spreadsheet gaps

No inline cell editors/validation, undo/redo, clipboard/cell-range selection,
arrow-key spreadsheet navigation, row/column drag and reorder, resize handles,
dynamic column visibility/pinning menus, hierarchical row expansion, saved-view
tabs/persistence, configurable action confirmations, custom rich cell renderers,
or direct multi-sort UI. Supplied multi-sort state is applied, but picking a
header sort proposes one sort. There is no continuously sliding shared hover
rectangle: per-cell layers preserve whole-row coverage with opacity transitions.
There are no screenshot pixel-diff receipts against upstream in this owned
fixture. The broader migration must not count this as full spreadsheet parity.
