# Native Calendar and DatePicker cohort

Pin: `@effect/ui` and `@effect/ui-kit` at `22128c656d2aa86ced33a2d28abe1e226de52bad`; Effect `4.1.6`.

Import `Calendar` / `RangeCalendar` from `./calendar.ts`, and `DatePicker` from `./date-picker.ts`. Import `styles.css` and `calendar-native.css`; include these TypeScript files in the consumer Tailwind source scan. Package exports and registry wiring are owned by the coordinator.

All wrappers take `(h, props)` with a stable `key`. Callers own `value`, visible `month`, and an explicit `today`. Dates accept native Effect DateTime values, including Zoned; emitted dates are midnight UTC calendar days. No host-local `new Date` conversion or implicit clock is introduced.

- Calendar: `value: DateTime | null`, `onPicked(date)`, `onRequestedMonth(month)`.
- RangeCalendar: `value: { start, end } | null`, `onPicked({ start, end })`, `onRequestedMonth(month)`. The native child owns its transient anchor/hover preview; Escape cancels that draft. Picked ends are ordered. Stable keys preserve drafts; a changed key deliberately resets them.
- DatePicker: single-date value plus controlled `open`, required `label`, `onRequestedOpen(open, reason)`, the same date/month callbacks. Typed input may emit null. The native kit owns locale parsing, positioning/top-layer mounts, outside/focus dismissal, composition-safe Escape, and scoped focus return. Parent must accept close requests to close.

Shared options include `months`, `min`, `max`, `firstDayOfWeek`, `locale`, `disabled`, `readOnly`; appearance adds `compact`, `cellSize`, `className`, `reducedMotion`, `booked(date)`, `unavailable(date)`, and `dayDetail(date)` (native title tooltip). Booked days have a line-through, are aria-disabled and cannot be picked. Unlike out-of-bound dates, unavailable dates remain keyboard-focusable per the native kit contract.

## Verified

`bunx --no-install tsrs --noEmit -p effect-ui/fluid/tsconfig.json` passed after adding these files. Production Vite build passed (460 modules); `bun effect-ui/fluid/calendar-browser/verify.mjs` passes against preview on port 5443. The suite exercises parent acceptance/rejection, exactly one tab stop per calendar, ArrowRight, PageDown focus through month replacement, unavailable booking suppression, two-month range hover/commit, picker initial focus, Escape and selected-day focus return, and outside focus preservation. Screenshot: `.audit/calendar-native.png`.

Reproduce:

```sh
bunx --no-install vite build effect-ui/fluid/calendar-browser --outDir ../../../.audit/calendar-native-dist
bunx --no-install vite preview effect-ui/fluid/calendar-browser --outDir ../../../.audit/calendar-native-dist --host 127.0.0.1 --port 5443 --strictPort
bun effect-ui/fluid/calendar-browser/verify.mjs
```

## Explicit remaining parity gaps

This is a verified native subset, not full parity with the existing Foldkit Calendar/DatePicker. Old strip/stacked layout, year/month dropdown navigation, week-number display, multiple-date selection, authored slot overrides/custom date libraries, booking-range exclusion rules, custom today/zone provider, selected-date deselection/required semantics, detail ARIA descriptions, shared-element hover/ghost/exit/month-slide animation, time and date-time editors, range popup presets/footer draft actions, and density/viewport regression matrices are not ported. Native range commits may cross unavailable dates; callers must validate booking policy before acceptance. Day detail currently supplies only `title`, not old custom detail markup. The current popup is a locale text input plus calendar trigger, changing the original segmented trigger contract. No exact original-upstream or checked-baseline visual parity claim is made.
