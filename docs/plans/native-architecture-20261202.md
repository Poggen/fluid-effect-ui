# Strengthen native component architecture checks

This ExecPlan is a living document. Maintain its progress and decisions through qualification.

## Purpose / Big Picture

Keep shared component initialization deterministic, resource work scoped and native utilities checked against the actual stylesheet. Keep component APIs, exact SDK pins, reviewed patches, motion ownership and deployment behavior intact. All changes remain local.

## Context and orientation

Editable libraries live under effect-ui/fluid, charts and ramka/src; the normal app is effect-ui/showcase. scripts/native/guardrails.ts checks module boundaries plus native ownership and style controls. The ownership rule and resolver reuse the proven Racing Coach Oxlint implementation, using public lexical scope/import APIs. scripts/native/consumer.ts installs an immutable registry preview then typechecks, builds and tests real DOM contracts in Chromium and WebKit. Effect 4.1.6 and UI 22128c6 stay exact.

The initial dirty Preview 52/switch work belongs to the owner. Original status, diff and source bytes are under .audit/native-architecture-20261202/before. Its accepted Preview 52 payloads remain at .audit/sdk-preview52-scroll-area/registry with exact protected hashes recorded in protected-preview52.json. New local Preview 54 uses isolated absolute SHOWCASE_OUT_DIR at .audit/native-architecture-20261202/showcase-dist, preserving default dist 18, accepted Preview 52, and frozen task Preview 53 manifests/payloads.

## Progress

- [x] Inventory HEAD ca6028728c5f191d2a5fd016d25d316df480da1c, dirty state, installed API and active process conflicts; preserve owner bytes.
- [x] Enforce native lifecycle/runtime ownership with the existing lexical linter and 35 rejection/allowed controls.
- [x] Acquire one UTC snapshot through an owned command, preserving immediate non-date DOM and retained text-to-date editor transitions.
- [x] Calibrate native utility checks, suppression policy and strict compiler flags against actual source.
- [x] Qualify actual ownership lint: 417 production files, zero diagnostics, 9.419s lint / ~105 MiB peak; strict tooling and fluid Effect checking clean.
- [x] Run normal strict check, full lint, 366 unit tests, isolated production client/SSR/prerender/registry build and formatting.
- [x] Run all 11 normal production showcase scripts against Preview 54 in Chromium and WebKit, including 90 routes and 78 API references per browser and three exact computed-style equivalence pairs.
- [x] Create exactly one fresh shadcn consumer for Preview 53, then overwrite its vendored sources with Preview 54 after the real empty-cell hit-target regression; verify all 317 installed bytes and unchanged SDK/patch/adapter.
- [x] Pass the complete installed-consumer matrix and bounded agent-browser visual smoke, close owned servers/browsers, and retain the one 205 MiB consumer for owner review.

## Milestones

Use scripts/native/oxlint-plugin-native-ui.ts and native-ui-provenance.ts for bounded ownership enforcement through imports, unchanged local bindings, destructuring and bound runners. Deferred Effect/Command/Mount callbacks remain owned work; eager arguments remain checked. ui-purity-verify.ts protects 23 rejection cases and 12 allowed cases, including ManagedRuntime instance annotations, captured browser stores, shadowed names and production browser-named modules. ui-purity-check.ts invokes the same existing linter on 417 explicitly discovered production TS files. It fails closed if discovery is empty. General type inference, dynamic keys and interprocedural helper/barrel analysis remain outside the guarantee; ARCHITECTURE.md states these limits.

DataTableCellEditor acquires UTC today once through a private Command reading DateTime.now. A typed message stores the snapshot. Date picker admission waits for it; other editors mount immediately. Every editor acquires that fact, so changing a retained text editor to a date editor does not remain busy. Selected month and the mounted snapshot survive later props changes. TestClock/TestHost tests cover midnight and retained transitions; independent installed-browser tests cover actual focus, selection, Escape and reduced motion. No test-only production export remains.

Better Tailwind CSS 4.11.0 uses showcase/src/styles.css. Exact CSS hooks come from the normal production stylesheet import closure parsed by PostCSS plus selector-parser 7.2.0. Separate per-file semantic marker entries preserve published DOM/icon/customization hooks; near-name typos fail. CSS layers/cascade are unchanged. Pure fallback lookups are bound before class composition to avoid the maintained plugin mistaking enum keys for classes. Remove only verified inert showcase utilities and the overridden suggestions margin, with original CSS hashes and production computed-style equivalence proof. Keep published font-heading-display as an exact external hook. Native TS suppressions are forbidden; described ts-expect-error is allowed only in compiler-negative test files. Compatible stricter flags reject unused locals/parameters, unreachable code, unused labels and switch fallthrough.

## Validation and acceptance

From this repository run bun --no-env-file scripts/native/ui-purity-verify.ts, bun --no-env-file scripts/native/style-verify.ts, and bun --no-env-file scripts/native/ui-purity-check.ts. All 35 ownership and 14 utility/suppression cases must pass, and the 417 actual production files must have zero ownership diagnostics. Normal strict fluid checking must have zero Effect errors/warnings and zero TypeScript diagnostics.

After the coordinated host slot, run bun --no-env-file run check with absolute SHOWCASE_OUT_DIR pointing at the isolated task output, then bun --no-env-file run format:check, the normal test:showcase with the same output, and exactly one test:consumer install. Reuse that installed consumer for any browser retry. Never edit source/tests while repo tests run. Root check already builds the actual showcase; CI independently qualifies that artifact and the installed consumer with a required aggregate, so no additional artifact framework is needed. Code checks require no application credentials. Retain all exact logs under .audit/native-architecture-20261202, distinguish regressions from baseline failures, and reconcile only task-owned browsers/servers.

## Surprises & Discoveries

Showcase periodic facts already use Effect Clock subscriptions. Preferences persist in typed URL search, not localStorage; shared playground URLs now use one Schema JSON-envelope codec both ways without adding a storage/cross-tab feature. DataTableCellEditor was the only native unsafe init clock. The original source fails the injected-clock and SSR-admission regressions. A first date-only Command candidate failed a retained text-to-date transition; the current always-acquire snapshot repairs it while text DOM remains immediate.

The first full gate stopped on a new test multipleEffectProvide warning; a single contextual TestHost/TestClock Layer fixes it without disabling metadata. Two semantic TypeScript scan candidates were too costly (one 3.5 GiB / 29 s, another timed out 30 s). They are retired under retired-semantic with their receipts. The final implementation uses existing Oxlint only. A multi-directory Bun glob returned no files; the final established recursive glob discovers 1030 TS files and filters 417 production targets, failing closed when empty.

## Decision Log

Use scoped clock acquisition instead of new now props for general reusable components. Reuse existing Oxlint scope/import enforcement instead of a new semantic compiler checker; preserve precise bounded claims and all controls. Preserve SDK/patch pins and accepted Preview 52 bytes. Two exact style dependencies and @oxlint/plugins 1.88.0 are dev-only; the plugin API version matches existing Oxlint. Keep code, production artifact and installed-consumer proof distinct. No commit, push, publish or deploy.

## Outcomes & Retrospective

All authorized work is local and qualified. The normal Preview 53 check passed all configured strict projects with zero Effect errors/warnings and zero TypeScript diagnostics, full lint, 92 Fluid/codec tests, 157 chart-core tests and 117 Ramka tests (366 total), then built the actual client/SSR/prerender and 317 registry sources. Preview 54 changes exactly one installed source versus 53: the normal DataTable edit trigger gets intrinsic min-h1lh so null/empty values retain a mouse hit target; the separate link-icon branch remains unchanged. Its three date-clock/lifetime tests, full Fluid strict checking, normal showcase/script typechecks, affected lint/format and actual production build passed. Unchanged chart-core/Ramka unit sources retain the earlier green proof.

The full normal Preview 54 showcase suite passed in both browsers. The same single consumer at .verification/effect-ui-consumer-E4CjDP passed check/build and all 317 installed byte comparisons with the exact existing SDK, adapter and patch. Its browser results contain 48 individual results plus four separately logged Switch-form cases: all four date-editor engine/motion cases, 16 natural/held filter cases, four live maximization cases and four identity/disposal cases passed. Eight narrowly classified trusted null-error ResizeObserver notices remain diagnostic; no genuine page errors occurred. The agent-browser visual smoke confirms a real empty-date mouse opening and Escape focus restoration to a 696 by 20px trigger. Screenshots, accessible evidence, exact hashes and cleanup are under .audit/native-architecture-20261202. No task servers or browsers remain; the single consumer is retained at 205 MiB for owner review/backport.

The first showcase run exposed duplicated visible install metadata still advertising 52; one pure registry-cohort constant now drives both browser install instructions and the generator. This metadata correction preserved every emitted Preview 53 payload byte. The empty-trigger regression was proven on 53 before creating immutable 54. Browser-test corrections use the actual numeric input display and await the newly mounted/currently focused editor before actions; all canonical-date, focus, mouse and keyboard assertions remain. No delays, timeout increases, forced clicks or fixture bypasses were added.

Optional Effect diagnostics beyond the normal showcase gate exposed five existing host/highlighter findings (prerender/vite fs/path imports and highlighted-code async); untouched files, recorded separately in cohort-showcase-typecheck.log. The normal gate remains green. Existing CSS optimizer @property and bundle-size notices remain separate from strict diagnostics.

The first combined-plugin style control at default parallelism failed with
`Error running JS plugin ... Internal error` after roughly 100 seconds. The same 14
controls pass with --threads=1. The actual ownership guard, style controls and
normal lint launcher now serialize JS-plugin workers without weakening rules or
assertions. The prior failure remains in check-combined-plugin-failed.log.
