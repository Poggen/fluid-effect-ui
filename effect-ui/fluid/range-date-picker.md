# Native range date picker

Native `@effect/ui` + `@effect/ui-kit` `22128c656d2aa86ced33a2d28abe1e226de52bad`, Effect `4.1.6`.

```ts
RangeDatePicker(h, {
  key: 'report-period',
  props: {
    id: 'report-period',
    value: model.range, // { start: DateTime.Utc, end: DateTime.Utc } | null
    open: model.periodOpen,
    today, // explicit midnight UTC, deterministic SSR
    label: 'Report period in UTC',
    locale: 'en-US',
    months: 2,
    cellSize: 36,
    className: 'report-date-picker',
    presets: [{ id: 'week', label: 'Last 7 days', value: lastSevenDays }],
  },
  onEmit: {
    Committed: ({ value }) => Message.AcceptRange({ value }),
    OpenChangeRequested: ({ open, reason }) => Message.PeriodOpen({ open }),
  },
})
```

Use `styles.css`, `calendar-native.css`, and Tailwind scanning of this file plus `calendar-parts.ts`. Parent integrates package/registry exports; this task changes only `range-date-picker*` files.

Set `name` to submit the accepted range as two ISO dates joined with a slash. Outline and ghost variants support shared `shape`, `orientation`, `showWeekNumber`, and `booked` dates. Outline consumers can supply a `clear` slot with a control that asks the parent to clear its accepted value. `DateRange`, `RangeDatePickerProps`, `RangeDatePickerPreset`, and `RangeDatePickerEvents` are exported.

The caller owns accepted range and open state. The native component owns draft/month. A second day selection changes only the draft; Apply emits `Committed({value})` then `OpenChangeRequested({open:false,reason:'apply'})`. Parent may reject the committed range. Cancel, Escape, and dismissal discard an uncommitted calendar selection. Reopening and external accepted-value changes reset the draft/month/anchor from accepted props. Apply is disabled during an incomplete native range anchor. Optional presets edit the draft and require Apply. With `commitOnSelection`, a completed range or preset emits the commit and close requests immediately. Bounds and booked dates reject presets and ranges that cross them. UTC ranges normalize to midnight and order their endpoints.

Native Popover owns portal, placement, initial focus, scoped resources, outside/focus dismissal and final focus. Native RangeCalendar owns keyboard focus, temporary anchor/hover preview, and Escape cancellation of its in-progress anchor; a subsequent Escape closes the popover. It is used directly with shared `calendarContent`, since the convenience wrapper hides the `anchor` state needed for Apply eligibility. No dependency patch or legacy Foldkit bridge.

With `typeable`, a valid typed edit commits on Enter or when focus leaves the picker. The parent receives `Committed` before an adjacent button handles its click. Moving from the field into the calendar keeps the edit open. Choosing a day or preset takes over from the typed edit, and Escape discards it. The typed field reserves space for the localized range so editing and accepting a value do not shift adjacent controls.

For a compact toolbar, set `iconOnly: true` and `variant: 'ghost'`. Fluid renders a calendar button labelled by `label`; its accessible description uses `triggerTooltip` when supplied and the accepted range otherwise. Set `triggerTooltip` to customize the Fluid Tooltip shown on hover and keyboard focus. With `typeable: true`, the text field sits inside the calendar popup and receives initial focus on keyboard open. Enter commits the typed range and Escape discards it. The `clear` slot belongs to the standard outline layout.

## Evidence

- Full Fluid strict `bunx --no-install tsrs --noEmit -p effect-ui/fluid/tsconfig.json`: passed.
- Production `vite build`: passed, 459 modules.
- `bun effect-ui/fluid/range-date-picker-browser/verify.ts`: passed against production preview.
- Browser exercises keyboard Enter open and initial popup focus, incomplete-anchor Apply disabled, mouse range edits without commit, Cancel restore/focus return, ArrowRight+Enter keyboard range completion, keyboard Apply commit, Escape discard/focus return, outside discard with outside focus preserved, presets without early commit, parent commit rejection, accepted preset commit, external accepted-range resynchronization.
- Preview 5 SSR renders a single labeled button with the accepted range. The production fixture passed keyboard selection and Apply, Escape and focus return, and mouse Cancel in Chromium and WebKit at 390 and 1280 CSS pixels. The WebKit test used Option+Tab to reach buttons.
- Screenshot `.audit/range-date-picker-native.png`.

Reproduce with:

```sh
bunx --no-install vite build effect-ui/fluid/range-date-picker-browser --outDir ../../../.audit/range-date-picker-native-dist
bunx --no-install vite preview effect-ui/fluid/range-date-picker-browser --outDir ../../../.audit/range-date-picker-native-dist --host 127.0.0.1 --port 5444 --strictPort
bun effect-ui/fluid/range-date-picker-browser/verify.ts
```

## Differences and unverified scope

The caption follows the original format. A range within the UTC year of `today` uses a label such as `Oct 9 → Nov 9`. If either endpoint falls outside that year, the caption shows both years. Initial non-typeable popup focus follows native Popover tab order. Range date-time values remain outside this component’s API. Calendar month-strip and moving range-layer motion remain open. Editable whole-date-segment entry and responsive side-by-side presets are qualified below. The existing calendar CSS is required.

## Editable date segment

Set `typeable: true` to render one editable date-range segment in the same field. This follows the pinned React shape: the date or range is a single text segment, alongside separate time segments in `DatePicker`. It is not three day/month/year spinbuttons.

The input opens its anchored native Popover on mouse click or keyboard arrival and retains typing focus. It accepts ISO dates, locale-ordered numeric dates, localized month names, the English `today`/`tomorrow`/`yesterday` keywords, and ranges joined by `→`, `->`, `to`, or a spaced dash. Reversed endpoints are ordered. Parsing uses the explicit UTC `today`; it never invokes host-local date parsing. A valid draft previews the calendar without changing the named form value. Enter or an outside focus move requests an accepted commit; Escape discards it. Invalid and booked ranges do not commit. This field-edit commit is independent of the popup's optional Apply action.

The existing non-null `Committed` contract remains. An empty typed range is discarded; use the public `clear` slot to request a null accepted value. Single-date `DatePicker` can emit null when its text is cleared. This is an explicit remaining difference from React's nullable range value.

Presets sit in a 152px rail beside horizontal calendars. Explicit vertical presentation and phone widths place them after the calendar. Their selected state is exposed with `aria-pressed`, and their shared hover highlight honors reduced motion. The date/range label reserves each locale's widest month and weekday parts so accepted-value changes do not shift following segments.

Preview 16 evidence and rerun instructions: `.audit/parity16/dates/results.md`.
