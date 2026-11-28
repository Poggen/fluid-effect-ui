# Native Effect UI Candlestick cohort

Local candidate, not a parity-complete registry release. Source geometry, marks,
axes, gradient scoping, chart focus resolver and candle entrance resource come
from checked OSS base `dbb577c`. The generated engine contains no Foldkit imports;
the source build rejects Foldkit runtime imports before emitting code.

Pins: `@effect/ui` `22128c656d2aa86ced33a2d28abe1e226de52bad`, Effect `4.1.6`,
TanStack Charts `1.1.0`, motion-dom `12.43.0`.

## Consumer contract

Import `CandlestickChart` and `CandlestickProps` from `./candlestick` until the
parent adds the registry/package export. Import `./styles.css` and
`./renderer-styles.css` before Tailwind. Keep the original Tailwind pipeline
and include the installed source tree in content scanning.

```ts
CandlestickChart(h, {
  key: 'prices',
  props: {
    id: 'prices',
    ariaLabel: 'Daily prices',
    data: [{ date: 1704067200000, open: 10, high: 22, low: 8, close: 12 }],
  },
})
```

`date` is epoch milliseconds, replacing Date-valued row inputs. Data and options
are native schema-checked props; parent updates props through Effect UI. A stable
key and id retain one host and live SVG; changing the key intentionally remounts.
There are no child events, queries, provider requirements or application services.
Typed mount arguments update the retained renderer without a DOM configuration
attribute. Schema equivalence suppresses duplicate initial argument replay.
The native mount owns the renderer, entrance animations, media
listener and settlement timer and releases all on scope close. Server rendering
uses native SVG nodes and a permanently accessible OHLC table. Hydration replaces
only the SVG fallback with the original chart renderer; the table stays available.

Options currently supported: width/height, candleWidth/candleGap,
positiveFill/negativeFill, insideStrokeWidth, animate/animationDuration,
grid, xDomain (epoch pair), xDomainSlotCount. Axes are included.

## Verification

- `bun run charts:build`: extracted compiler, source entrance
  resource and original stylesheet; Foldkit view-binding AST check passes.
- `bunx tsrs --noEmit -p effect-ui/charts/candlestick-engine-tsconfig.json`:
  strict-checks actual original compiler integration, not only the declaration.
- `bunx tsrs --noEmit -p effect-ui/charts/candlestick-tsconfig.json`: native props,
  SSR/view, mount and hydration fixture pass.
- `bun effect-ui/charts/candlestick-browser-render.ts`: SSR fixture succeeds.
- `bunx vite build --config effect-ui/charts/candlestick-browser-vite.config.ts`:
  production build succeeds.
- `node effect-ui/charts/candlestick-browser-test.mjs URL`: agent-browser checks
  SSR hydration, scoped gradient ids, accessible data, stable SVG on update,
  zero connected chart/animations after unmount, and reduced-motion remount.
  Receipt: `candlestick-browser-receipt.json`; visual: corresponding PNG.

## Explicit gaps

This contract does not yet expose arbitrary original Cartesian layer children,
reference areas/pattern layers, tooltip content, selection/brush, phase callbacks,
custom margins, domain formatting or hover-fade treatment. The existing all-pages
and regression matrix has not been ported or compared to upstream for this entry.
The receipt is measured lifecycle/geometry smoke evidence, not full visual parity.
Scatter is not migrated by this cohort. Keep both original published routes and
registry entries unchanged until these gaps are closed and parent gates pass.
