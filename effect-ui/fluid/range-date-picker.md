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

The Agent Stats Overview toolbar uses one Period control beside View. Its date-only Foldkit picker rendered a button with a formatted range and a hidden form value. Keyboard users opened the button and selected dates in the calendar. Use this `RangeDatePicker` as that single Period control with `label: 'Report period in UTC'`, `locale: 'en-US'`, `months: 2`, and `cellSize: 36`. The caller receives typed dates through `Committed`; the component does not render a hidden form field. Separate From and To controls belong to the People and Team compositions. `DateRange`, `RangeDatePickerProps`, `RangeDatePickerPreset`, and `RangeDatePickerEvents` are exported.

The caller owns accepted range and open state. The native component owns draft/month. A second day selection changes only the draft; Apply emits `Committed({value})` then `OpenChangeRequested({open:false,reason:'apply'})`. Parent may reject the committed range. Cancel, Escape/outside/focus dismissal never emit Committed. Reopening and external accepted-value changes reset the draft/month/anchor from accepted props. Apply is disabled during an incomplete native range anchor. Optional presets edit the draft and require Apply. min/max bounds disable unavailable presets and commits. UTC ranges normalize to midnight and order their endpoints.

Native Popover owns portal, placement, initial focus, scoped resources, outside/focus dismissal and final focus. Native RangeCalendar owns keyboard focus, temporary anchor/hover preview, and Escape cancellation of its in-progress anchor; a subsequent Escape closes the popover. It is used directly with shared `calendarContent`, since the convenience wrapper hides the `anchor` state needed for Apply eligibility. No dependency patch or legacy Foldkit bridge.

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

The caption follows the original format. A range within the UTC year of `today` uses a label such as `Oct 9 → Nov 9`. If either endpoint falls outside that year, the caption shows both years. Initial native popup focus goes to Previous month, and Tab reaches the calendar day stop. Text entry and date-time ranges are outside this component’s current API. Advanced layout, shared-element motion, booking-span policies, and full visual parity remain open. The existing calendar CSS is required.
