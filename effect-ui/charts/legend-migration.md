# Native chart primitive cohort

Native UI snapshot `22128c656d2aa86ced33a2d28abe1e226de52bad`, Effect `4.1.6`.
Checked source: OSS revision `dbb577c`, `registry/charts/src/{legend,series-point-marker,cartesian/tooltip-box*,kit/loading}`.

## Public contract

- `ChartLegend(h, { id, items, hoveredIndex, onHoverChange, ...presentation })` replaces the Foldkit recipe + Binding. Generic item inference retains complete caller metadata. The parent owns `hoveredIndex` and maps `(index: number | null) => Message` explicitly. Original ready-made row buttons keep pointer, focus, blur, Tab order and accessible labels. `onLayoutMeasured` and `onFocusObserved` optionally map DOM observations into parent messages. `requestedFocus: {index, epoch}` replaces the Foldkit `RequestedFocus` child message; change `epoch` to repeat a request. The single scoped native mount owns measurement/focus listeners and focus requests.
- `Legend(h, { ...owner, children })` supports both composable rows and the root render callback. The child callback receives `(itemContext, parts, legendContext, h)`; content is native `View.Input`. Exported `LegendItemComponent`, marker/label/value/progress parts, context helpers, hover-provider functions and Profit/Loss helpers retain their source roles. `ProfitLossLegend(h, {id, hoveredIndex, onHoverChange, align?, className?})` replaces its Block factory.
- `SeriesPointMarker(h, configuration)` is a native SVG child rather than a Block + Layer. Its mounted inner group owns the exact returned Web Animation; changed typed entrance arguments cancel/restart that animation. Position-only changes retain it. Argument equivalence distinguishes `0` from `-0`, treats repeated `NaN` dependencies as equal and ignores the replayed initial arguments. Native scope removal cancels the owned animation. There is no Foldkit Live/Paused stream in this public API; the native mounted scope defines resource lifetime. Keep a stable parent key for retained SVG identity.
- `BarLoadingSkeleton(h, {key, props: {id, innerWidth, innerHeight, ...}})` is a native child component. Supply a stable `key` and SVG-unique `id`. The component owns its deterministic sweep tick. A real CSS `animationiteration` advances the source seed. `initialReducedMotion?: boolean` replaces the separate Foldkit initialization boolean; a mounted media-query listener remains authoritative. `initialBarLoadingSkeletonPreference` exposes the original sampling Effect. Zero-size output retains an empty native owner group so the preference subscription remains active.
- `TooltipBox(h, {id, containerId, x, y, containerWidth, containerHeight, visible, ...positioning, children, className?, panelStyle?, backgroundColor?})` replaces serializable configuration requests plus separate view inputs. `createTooltipBox(policy)` constructs a stable renderer with the original reduced-motion policy and optional MotionValue position sources. Construct that factory once outside views. No setup Layer is required. The native mount reuses the source spring/measurement/entrance implementation, moves the same host to the external container, and restores its origin before scoped disposal. `visible:false` keeps a hidden host while releasing occurrence motion; the Foldkit view removed the host. Native SSR includes the deterministic tooltip subtree (hidden when requested); Foldkit SSR deferred that subtree until mount. Consumers must account for this deliberate SSR/DOM-presence difference.

All four modules are self-contained in the native family. `legend-engine.js` is generated from checked pure geometry, context helpers, style conversion and DOM motion resources by `bun run charts:build`. It contains no Foldkit runtime. No original-source path is needed by the installed components. `legend-engine.d.ts` describes that extracted boundary. Development baseline/build fixtures intentionally import the checked source. Styling uses the existing `styles.css` and canonical `renderer-styles.css`; there is no second component CSS recipe source.

## Evidence

- `bunx tsrs --noEmit -p effect-ui/charts/legend-tsconfig.json` passes.
- `bunx effect-tsrs diagnostics --project effect-ui/charts/legend-tsconfig.json --strict --type-check`: zero Effect errors/warnings and zero TypeScript diagnostics; preview API/numeric-domain suggestions remain informational. Exact diagnostic receipt: `legend-diagnostics.log`.
- `bun test effect-ui/charts/legend.test.ts`: four tests. Direct Foldkit SSR versus native SSR comparisons cover normalized semantic DOM, class recipes and source SVG for basic/progress/custom/composable legends and skeleton. Further cases cover all center/bottom, reduced/animated, zero-size combinations, marker ring ordering, metadata and progress accessibility, and original numeric CSS unit conversion. The browser fixture checks signed-zero/NaN entrance behavior and exactly one initial entrance.
- Build and compare the real production browser fixture:

```sh
bun effect-ui/charts/legend-browser-render.ts
bunx vite build --config effect-ui/charts/legend-browser-vite.config.ts
bunx vite preview --config effect-ui/charts/legend-browser-vite.config.ts
node effect-ui/charts/legend-browser-test.mjs \
  http://127.0.0.1:5423/legend-browser.html \
  effect-ui/charts/legend-production-receipt.json
```

`legend-production-receipt.json` records matching baseline/native geometry and styles for twelve sampled legend button/row/marker/track/indicator/composable elements: width, height, font size, foreground/background, radius, padding and gap. Example matches: buttons `420×32`, rows `404×20`, markers `10×10`, progress tracks `404×6`; progress widths `242.390625` / `161.59375` in both renderers. These are measured samples, not a claim of whole-site pixel equivalence.

Production interactions pass: SSR adoption, parent hover/focus, native Tab order, programmatic focus, marker identity, no position-only entrance restart, distinct signed-zero entrance, repeated-NaN acceptance, old animation cancellation, stable tooltip reparent/flip and hide/show, naturally observed CSS sweep cycles, signed center geometry, zero-size rendering, live reduced-motion changes and restoration. Removal and repeated remount leave no connected tooltip portal or owned animation. Browser errors are empty. Screenshots: `legend-production-receipt.png`, `legend-production-receipt-source-baseline.png`.

This primitive fixture is Chromium verification. The main cohort owner still owns all-pages/upstream visual coverage, registry admission and clean-consumer verification.

The source comparison uses the frozen `legend-baseline.html` fixture. Its old framework generator has been retired.
