# Scatter native cohort

Local candidate using UI `22128c656d2aa86ced33a2d28abe1e226de52bad`, Effect
`4.1.6`, TanStack Charts `1.1.0`, motion-dom `12.43.0`.

Public entry: `ScatterChart`, `ScatterProps`, `ScatterPoint` from `./scatter`;
`ScatterSeries` schema/type from `./scatter-props`. Props are `{ id, ariaLabel,
data, series, width?, height?, grid?, animationDuration? }`. Rows contain numeric
`date` epoch milliseconds and numeric series fields. Each series has `dataKey`,
optional `label`, `yAxisId`, fill/stroke, radius, strokeWidth, ringGap,
outlineWidth/outlineColor, animate, enterBlur and boolean/custom yGradient.

Stable chart id and component key retain the exact checked source Scatter SVG
compositor, circle groups and renderer. Native SSR renders source geometry and
an accessible numeric table; hydration mounts the source renderer while hiding
the fallback. Source projection ids use a separate SSR scope so hidden server
nodes cannot collide with mounted gradients. Mount owns renderer, source
entrance resource, media query listener, timer, grid masks
and paint gradients; unmount releases them. No providers, queries or child events.
Typed mount arguments update that renderer directly; schema equivalence suppresses
duplicate initial argument replay. Configuration is not transported through DOM attributes.

Import `./styles.css` and canonical `./renderer-styles.css` before Tailwind and
scan installed chart source. No new renderer stylesheet copy is required.

Verification commands:

- `bun run charts:build`
- `bunx tsrs --noEmit -p effect-ui/charts/scatter-engine-tsconfig.json`
- `bunx tsrs --noEmit -p effect-ui/charts/scatter-tsconfig.json`
- `bun effect-ui/charts/scatter-browser-render.ts`
- `bunx vite build --config effect-ui/charts/scatter-browser-vite.config.ts`
- `node effect-ui/charts/scatter-browser-test.mjs URL`

Production browser receipt: `scatter-browser-receipt.json`; screenshot:
`scatter-browser-receipt.png`. The two-series fixture renders 15 original
circles (discs, rings, outline), gradients and grid masks. It checks hydration,
unique ids, accessible labels/table, keyboard chart focus, stable host and live
renderer on value update, cleanup and reduced-motion remount. The source build
rejects Foldkit runtime imports before emitting code.

Explicit gaps: no tooltip/custom content, active point overlay or hover fading,
selection/brush, callback events, phase controls or custom axis/margin/layer
composition. Hover fading is disabled deliberately until the matching original
active point overlay is mounted. Original upstream/all-pages screenshot and
regression-matrix comparison remains parent integration work; this receipt is
lifecycle/geometry smoke evidence, not full visual parity. Registry and published
showcase remain unchanged.
