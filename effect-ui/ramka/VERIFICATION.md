# Ramka Maximize verification receipt

Source base: OSS `dbb577cd43f4bf5771e309bed2ab5a0777485748` plus local cohort. Effect UI snapshot `22128c656d2aa86ced33a2d28abe1e226de52bad`; Effect 4.1.6.

2026-11-27, Chrome 157.0.8103.78, native Effect UI ownership fixture `/test/browser/`:

| Scenario                     | Observation                                                                                             |
| ---------------------------- | ------------------------------------------------------------------------------------------------------- |
| Inline initial render        | Chart text input visible; dialog.open false                                                             |
| Open                         | Native dialog.open true and :modal true; focus Close Revenue chart                                      |
| Escape close                 | dialog.open false; focus Maximize Revenue chart; scroll-lock overflow cleared                           |
| DOM continuity               | Saved chart element `===` current chart element after normal and reduced-motion open/close              |
| Native shared-element engine | Instrumented document.startViewTransition: normal open/close 2 calls                                    |
| Reduced motion               | matchMedia reduce true; open/close added 0 calls; native close, DOM continuity and focus restore passed |

`bunx --no-install tsrs --noEmit -p effect-ui/ramka/tsconfig.json`: PASS.
`bunx --no-install effect-tsrs diagnostics --project effect-ui/ramka/tsconfig.json --strict --type-check`: PASS, 0 errors/warnings (6 preview API suggestions).
`cd effect-ui/ramka && bunx --no-install vitest run --config vitest.config.ts`: PASS, 20 tests across 3 original morph geometry/style test files.

Scope limitations: fixture uses persistent generic caller content, not a Bklit chart. It proves the native component and Mount boundary, modal semantics, identity, native transition invocation and reduced-motion bypass. It does not measure visual delta, animation frame quality or full gallery parity. Mixed real-chart identity and route hydration are owned by the repository consumer verification. Multi-item Lightbox/zoom/gesture/thumbnail APIs and original all-pages Ramka examples are not yet ported.

`bunx --no-install e2e run --config effect-ui/ramka/e2e.config.ts --output .e2e`: PASS 2/2 targets (motion and reduced-motion), each verifies native :modal, Escape and close-button focus restoration, inline caller-content visibility, and exact DOM identity. Run ID `01a21da6-991a-7542-aff5-875c0e288a39`. Traces and video: `.e2e/results/` beside this file; machine report `.e2e/report.json`. This is a durable rerunnable owner-boundary regression.
