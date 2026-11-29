# Native Calendar and DatePicker cohort

Pin: `@effect/ui` and `@effect/ui-kit` at `22128c656d2aa86ced33a2d28abe1e226de52bad`; Effect `4.1.6`.

Import `Calendar` / `RangeCalendar` from `./calendar.ts`, and `DatePicker` from `./date-picker.ts`. Import `styles.css` and `calendar-native.css`; include these TypeScript files in the consumer Tailwind source scan. Package exports and registry wiring are owned by the coordinator.

All wrappers take `(h, props)` with a stable `key`. Callers own `value`, visible `month`, and an explicit `today`. Dates accept native Effect DateTime values, including Zoned; emitted dates are midnight UTC calendar days. No host-local `new Date` conversion or implicit clock is introduced.

- Calendar: `value: DateTime | null`, `onPicked(date)`, `onRequestedMonth(month)`.
- RangeCalendar: `value: { start, end } | null`, `onPicked({ start, end })`, `onRequestedMonth(month)`. The native child owns its transient anchor/hover preview; Escape cancels that draft. Picked ends are ordered. Stable keys preserve drafts; a changed key deliberately resets them.
- DatePicker: single-date value plus controlled `open`, required `label`, `onRequestedOpen(open, reason)`, the same date/month callbacks. Typed input may emit null. With `typeable: true`, the Fluid owner parses the complete date segment using the pinned upstream grammar against explicit UTC `today`; native Calendar and Popover own keyboard navigation, positioning/top-layer resources, dismissal and focus return. The legacy unstyled input remains the native kit DateField. Parent must accept close requests to close.

Shared options include `months`, `min`, `max`, `firstDayOfWeek`, `locale`, `disabled`, and `readOnly`. Use `orientation` for auto, horizontal, or vertical months, `showWeekNumber` for a week-number column, and `dayDetail(date)` for authored markup below the day number. The day button references that content as its accessible description. Single-month views display days from adjacent months by default. Multi-month views hide them while retaining the keyboard tab stop. Set `showOutsideDays` to override the default. Week-number mode defaults to ISO Mondays. An explicit non-Monday first day uses the locale's minimum-days rule. Booked and unavailable days remain keyboard-focusable and reject selection. A range that crosses an excluded day doesn't commit.

DatePicker supports outline and ghost composition, with optional `typeable` input, `clearable`, and `name`. Choose a controlled `time` or `timeRange` with a matching change callback, optional minute `step`, and 12- or 24-hour presentation. Time values use HH:MM. Changing the start time preserves the duration until the end-of-day cap. The optional named form field uses the ISO date, date plus time, or a pair of ISO local datetime strings joined with a slash. The explicit clock and UTC date semantics remain stable across SSR and hydration.

## Verified

`bunx --no-install tsrs --noEmit -p effect-ui/fluid/tsconfig.json` passed after adding these files. Production Vite build passed (460 modules); `bun effect-ui/fluid/calendar-browser/verify.mjs` passes against preview on port 5443. The suite exercises parent acceptance/rejection, exactly one tab stop per calendar, ArrowRight, PageDown focus through month replacement, unavailable booking suppression, two-month range hover/commit, picker initial focus, Escape and selected-day focus return, and outside focus preservation. Screenshot: `.audit/calendar-native.png`.

Reproduce:

```sh
bunx --no-install vite build effect-ui/fluid/calendar-browser --outDir ../../../.audit/calendar-native-dist
bunx --no-install vite preview effect-ui/fluid/calendar-browser --outDir ../../../.audit/calendar-native-dist --host 127.0.0.1 --port 5443 --strictPort
bun effect-ui/fluid/calendar-browser/verify.mjs
```

## Remaining upstream behaviors

The pinned React `1f716642` Calendar has animated text captions and chevrons, not month/year dropdowns. That older gap entry was inaccurate. Preview 16 adds whole-date/range segment typing, per-part stable label sizing, shared Calendar/preset/segment hover motion, responsive phone captions/navigation, and the date Popover's 80ms spring enter / 60ms leave. Original moving range-layer and month-strip/caption choreography remain open. The legacy non-typeable single-date popup still uses native DatePicker's immediate close lifecycle. See `.audit/parity16/dates/results.md` for measured scope and explicit differences.
