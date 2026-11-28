# Composition lane receipt

2026-11-27, local native cohort UI `22128c656d2aa86ced33a2d28abe1e226de52bad`, Effect `4.1.6`.

- `bun test effect-ui/fluid/card-composition.test.ts effect-ui/fluid/banner.test.ts`: 2 passed, 51 assertions. Native server renderer; no DOM shims.
- Owned files pass source formatting and `git diff --check`.
- `bunx --no-install tsrs --noEmit -p effect-ui/fluid/tsconfig.json`: passed before concurrent Calendar/Combobox fixture additions; subsequent broad runs show their unrelated in-progress errors. Strict Effect diagnostics report no errors in this lane's files. Tests use `Effect.runPromise(Effect.gen(...))`, no async callbacks.
- `bash effect-ui/fluid/card-browser/verify.sh`: Chromium PASS after final presentation edits. Card Space, independent action, dismiss; Field label click/focus and existing description/error ids; Tooltip focus-visible opening, Escape, hover delay, activation, scoped unmount/remount; Banner controlled refusal, accepted dismissal, one Exited event, reopen and interrupted-exit reopen. No page errors on fresh visual smoke.
- Screenshot inspected: `/tmp/native-composition-parity.png` (outside repository). Focused consumer fixture only; no measured all-variants or baseline screenshot-diff claim.

Known gaps: CardGroup hover shared highlight; Table observation/hover/header tracking (only semantic atoms ported); Tooltip group morph/shared-label animation and split-view clipping qualification; original independent-tooltip spring changed to CSS 80ms/60ms slide/fade; Banner custom per-instance springs not exposed. API/ownership changes in `../card-composition.md`. Complex DataTable untouched.
