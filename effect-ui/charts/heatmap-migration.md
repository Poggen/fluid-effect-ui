# Native Effect UI Heatmap

Entry: `heatmap.ts`. Requires the cohort pins `@effect/ui` 22128c656d2aa86ced33a2d28abe1e226de52bad and Effect 4.1.6. No setup Layer. Import the chart source styles and consumer Tailwind utilities (see `heatmap-browser-styles.css`). `bun run charts:build` reproducibly extracts the checked Bklit host, compiler, native tooltip, keyboard grid, motion and renderer into `heatmap-engine.js`; the build rejects any Foldkit runtime import. Historical release receipts are retained.

Use `HeatmapChart(h, { key, props, onEmit: { HoverChanged: Message.Hovered } })`. Props require a stable, globally unique `id`, `data` and `currentDate`. Every cell `date`, `xDomain` endpoint and `currentDate` is an epoch in milliseconds, rather than a Date object. Keep `currentDate` constant for the component lifetime and identical during SSR and hydration. Changing it requires an intentional new key/id. `width` controls the SSR scene width; the live chart follows its measured container.

Replace configuration children with `cells` (default `{}`), `xAxis: true`, `yAxis: {}`, `tooltip: {}` and `separator: {}`. `HoverChanged` emits `{index: number|null}` using source column/row indexing. For Agent Stats, put the original raw formatted calendar value in each cell's `tooltipLabel`; this replaces the previous callback that looked up the original observation. `observed: false` still hides unobserved dates. The normalization is the original checked Bklit compiler.

Scope owns the host, ResizeObserver, animation frames, keyboard/pointer handlers, delayed tooltip timers, and source renderer. The SSR fallback is visible without JS, is hidden after acquisition and restored on release. Host and SVG survive data updates; cell rect identity changes when the original compiler moves a cell between contribution-level groups.

Verified: `bun test effect-ui/charts/heatmap.test.ts`, strict `bunx tsrs --noEmit -p effect-ui/charts/heatmap-tsconfig.json`, SSR hydration of a production Vite bundle, native ArrowRight focus, exact raw-value tooltip, accessible label/description, data-update host/SVG identity, removal and remount. Browser receipts: `heatmap-production-receipt.json` and `heatmap-production-reduced-receipt.json`; screenshots with matching stems. Both runs exercise the same flows, the latter with the browser reduced-motion preference enabled. Source renderer respects reduced motion; no quantitative animation timing comparison against upstream was made here.

Explicit remaining API gaps: function `colorScale`, level pattern `levelStyles`, arbitrary tooltip HTML/panelStyle and separator label callbacks are not accepted. Use levelColors, serializable cell tooltipLabel and the supported separator fields. Arbitrary nested configuration children are not accepted. SSR resource definitions for patterned separators/levels are not reproduced; SSR fallback uses the checked scene geometry and accessible text. Full upstream/all-pages visual parity and clean installed consumer verification belong to the enclosing migration qualification, not this focused fixture.

Reproduce browser proof:

```sh
bun run charts:build
bun effect-ui/charts/heatmap-browser-render.ts
bunx vite build --config effect-ui/charts/heatmap-browser-vite.config.ts
bunx vite preview --config effect-ui/charts/heatmap-browser-vite.config.ts --host 127.0.0.1 --port 5419
node effect-ui/charts/heatmap-browser-test.mjs
node effect-ui/charts/heatmap-browser-test.mjs http://127.0.0.1:5419/heatmap-browser.html reduced-motion
```
