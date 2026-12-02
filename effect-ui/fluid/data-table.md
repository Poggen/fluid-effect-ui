# DataTable

Use `DataTable(h, { key, props, onEmit })` under an Effect UI host. Include Fluid
`styles.css` and `data-table.css` in your stylesheet and include the component
directory in Tailwind's source scan. The table's menus, editors, focus and pointer
resources share the host scope.

Public UI SDK `bindDrag` owns pointer capture, coalesced moves and release or
cancellation. `createRovingFocus` owns row and same-column control traversal.
The native table Mount releases those resources. Range selection, grouped or
pinned move restrictions and accepted width proposals remain table policy.

## Controlled state

The parent owns rows, columns, filters, sorting, search, selection, expanded
rows and pagination. Handle typed proposals in `onEmit` and pass accepted values
back on the next render. Parent handlers can reject changes. A filter or search
change can reset the page index while retaining the selection.

| Event                             | Parent state or action                                                            |
| --------------------------------- | --------------------------------------------------------------------------------- |
| `FiltersRequested`                | Apply `filters`.                                                                  |
| `SortingRequested`                | Apply `sorting`.                                                                  |
| `SelectionRequested`              | Apply `selectedIds`.                                                              |
| `SearchRequested`                 | Apply `search`.                                                                   |
| `PageSizeRequested`               | Apply `pageSize` and `pageIndex` together.                                        |
| `PageRequested`                   | Apply `pageIndex`.                                                                |
| `CellEditRequested`               | Update the value for `rowId` and `columnId`.                                      |
| `ColumnsRequested`                | Apply the proposed column widths, order or visibility.                            |
| `RowsRequested`                   | Apply the proposed row order. Manual ordering can also request a sorting reset.   |
| `ExpandedRequested`               | Apply `expandedIds`.                                                              |
| `RowActionRequested`              | Run the named action for the stable row ID.                                       |
| `UndoRequested` / `RedoRequested` | Apply an undo or redo to parent-owned history. Enable with `history`.             |
| `BatchActionRequested`            | Open parent-owned actions for the current selection. Enable with `batchShortcut`. |

Pass `pageSizes` alongside `pageSize` to expose a rows-per-page picker. When the
size changes, the requested zero-based page still contains the previous first
row. Pass the accepted size and page back together.

Use `slots.toolbarEnd` for an action beside the table's tools, and
`slots.beforeTable` for a view control beneath the toolbar. `showFooter: false`
hides the row summary and pagination. In the icon toolbar, set
`searchCollapsible: false` to keep search expanded. `filtersInitiallyHidden`
starts with the active chips tucked away while the filters still apply.
Set `emptyState` for context-specific empty text.

Rows use `{ id, values, parentId? }`. A child references its parent's stable ID.
Values can be strings, finite numbers, booleans, null or string arrays.
Columns support explicit width, left or right pinning, wrapping, filter options
and optional text, number, date, select or tag editors. Column and row schemas
are exported with the filter and sorting schemas for parent-owned models.

Use `editable`, `reorderRows`, `reorderColumns`, `resizable` and
`columnVisibility` to enable those controls. The page checkbox selects the
visible page. Ctrl/Cmd+A in a focused row selects all matching rows. Arrow keys
navigate the rows and expand or collapse groups. From a row control, ArrowUp,
ArrowDown, Home and End retain the same column. The body remembers one row tab
stop. Shift+Arrow grows or shrinks an anchored range while preserving unrelated
selected rows. Shift+click on a row checkbox or its cell selects or clears the
range from the last clicked checkbox. F2 edits a focused cell. Alt+Arrow moves a row or column. Resize separators
support ArrowLeft and ArrowRight. Shift+click on a sortable header adds it to
the current sort. Use `reducedMotion` for per-table motion policy.

Set `toolbar: 'icons'` for icon-only filter and column menus and a search
field that opens from its button. Opening search focuses the field. Escape on
an empty search returns focus to the button. Search text remains parent-owned.
The default text toolbar keeps search visible.

Saved views are parent composition. The showcase uses native Tabs and saves
each view's filters, sorting, search and column visibility in the parent model.
The table keeps menu state, hover, row focus and the current editor local. Changing the
component key recreates that interaction state. The saved-view example supports
pointer dragging and Alt+Arrow reordering. Everyone stays fixed and the active
view retains its identity after reordering. Escape cancels an active drag.

Text editors retain native text selection, copy and paste, including pasting
between cell editors. Clipboard shortcuts stay with the active input. The
pinned upstream has no spreadsheet-style rectangular cell selection or
multi-cell paste API. The frozen-table example's copy actions use the scoped
InputCopy service.

The playground's configuration link stores its rail settings. It does not
serialize edited rows, selection, filter text or history. Generated Effect UI
source includes labelled sample rows and parent-owned update handlers.

## Browser verification

The production fixture covers Add filter keyboard and outside dismissal, typed
filters, pinned hover geometry, context menu focus, controlled selection,
sorting, pagination and cleanup. It also renders the showcase's complete set of
DataTable specimens for browser verification by variant. Focused gesture cases
cover live accepted widths, rejected requests, pinned and selected-group moves,
Escape and pointer cancellation, retained DOM identity and unmounting an active
drag on 200 compact rows at narrow and wide widths.

```sh
bunx --no-install effect-tsrs diagnostics --project effect-ui/fluid/tsconfig.json --strict --type-check
bunx --no-install vite build effect-ui/fluid/data-table-browser
bunx --no-install vite preview effect-ui/fluid/data-table-browser --host 127.0.0.1 --port 4189 --strictPort
```

Run the suite in another command session.

```sh
bunx --no-install playwright test --config effect-ui/fluid/data-table-browser/playwright.config.mjs
```
