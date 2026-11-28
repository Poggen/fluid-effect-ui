# Native Effect UI Sankey

Entry: `sankey.ts`. Same UI22128c6 and Effect4.1.6 peer cohort as the other native charts; no setup Layer. Import source styles and consumer Tailwind utilities (see `sankey-browser-styles.css`). `bun run charts:build` extracts the checked Bklit Sankey compiler, host, keyboard and pointer handlers, font measurement, flow entrance, node motion, native renderer and tooltip resource into `sankey-engine.js`. the build rejects any Foldkit runtime import before emitting code.

Use `SankeyChart(h, {key, props, onEmit: {HoverChanged: Message.Focused}})`. Required: stable globally unique `id` and `data: {nodes,links}`. Nodes accept `{name,color?,category?,tooltipTitle?,tooltipValue?}`. Links accept `{source,target,value,color?,label?,tooltipValue?}`. Node/link style children become `node` and `link` configs. `valueFormat: {options?,prefix?,suffix?}` replaces the numeric formatting callback; Agent Stats uses `{suffix: ' users'}` with its chosen Intl options. Exact preformatted `tooltipValue` can override a row. `label` preserves the Agent Stats custom link title. `HoverChanged` emits `{kind: 'node'|'link'|'none', index: number|null}`. `hoveredNodeIndex` remains optional controlled input; explicit null clears it.

The source host's state observations are reduced into typed bridge-owned state. Tooltip content is text-only DOM owned by the scoped mount, with the source tooltip resource responsible for placement and announcement. It is committed before the host starts; pending observer reductions are ignored after release. The scope destroys the source host and removes the tooltip and surface. This avoids any custom Foldkit element or runtime registration. SSR fallback renders source geometry and labels without browser globals; live acquisition hides it. `width`/`height` set SSR scene dimensions; live layout uses measured width and `aspectRatio` (default `2 / 1`).

Verified: deterministic SSR including `42 users`, source links and accessible label/description; strict `sankey-tsconfig.json`; production Vite + agent-browser proof of hydration, host/path/SVG identity across update, ArrowRight focus showing `Finish35 users`, unmount removing host and tooltip, and single remount. Receipts and screenshots: `sankey-production-receipt.*`, `sankey-production-reduced-receipt.*`. The second run enables reduced motion. Same source motion implementation is reused; no quantitative upstream motion benchmark or all-pages screenshot comparison was run in this focused task.

Explicit gaps: arbitrary callback `nodeContent`/`linkContent`, rich tooltip Html, gradient/pattern custom resources and arbitrary color callbacks are not part of the serializable API. Use node/link colors, formatted tooltip text and the supported styling config. Repeated child carrier occurrences are not reproduced. Consumers needing unsupported rich content must keep that difference explicit. The default node numeric format here is integer Intl formatting; consumers needing the old default sessions suffix must request it via valueFormat. No registry or showcase exports were changed by this focused task.

Reproduce:

```sh
bun run charts:build
bun effect-ui/charts/sankey-browser-render.ts
bunx vite build --config effect-ui/charts/sankey-browser-vite.config.ts
bunx vite preview --config effect-ui/charts/sankey-browser-vite.config.ts --host 127.0.0.1 --port 5420
node effect-ui/charts/sankey-browser-test.mjs
node effect-ui/charts/sankey-browser-test.mjs http://127.0.0.1:5420/sankey-browser.html reduced-motion
```
