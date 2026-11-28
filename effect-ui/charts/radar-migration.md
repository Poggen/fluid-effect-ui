# Radar native cohort

Local candidate on UI `22128c656d2aa86ced33a2d28abe1e226de52bad`, Effect
`4.1.6`, TanStack Charts `1.1.0` and motion-dom `12.43.0`.

`RadarChart` is a native Effect UI component. `RadarProps` is its runtime schema.
`RadarArea`, `RadarGrid`, `RadarAxis` and `RadarLabels` construct serializable
`children` entries, preserving the checked source part options. Constructors,
part schemas, RadarDatum/RadarMetric/RadarChild, and RadarProps are exported from
`./radar`. `RadarEvents.HoverChanged({ index })` replaces `onHoverChange`; use the
component's native `onEmit.HoverChanged` mapping. There are no provider or query
requirements. Original Foldkit context hooks are not exposed; controlled
`hoveredIndex` and native events provide the parent-owned focus contract.

```ts
RadarChart(h, {
  key: 'skills',
  props: {
    id: 'skills',
    ariaLabel: 'Team skills',
    size: 400,
    data: [{ label: 'First', values: { speed: 70, quality: 80, safety: 90 } }],
    metrics: [
      { key: 'speed', label: 'Speed' },
      { key: 'quality', label: 'Quality' },
      { key: 'safety', label: 'Safety' },
    ],
    children: [RadarGrid(), RadarAxis(), RadarLabels(), RadarArea({ index: 0 })],
  },
  onEmit: { HoverChanged: ({ index }) => Message.Hovered({ index }) },
})
```

Source size/levels/margin, animate/enterDurationMs/staggerScale/enterTransition,
motionReplayKey, hoveredIndex, className/style and ariaDescription remain props.
Values are finite numbers; values outside 0..100 retain source extrapolation and
missing metric keys remain zero. Easing functions cannot cross serialized props;
use the supported string/numeric-array easing values. An explicit stable id is
required. Keep it and the native component key stable to preserve live identity.

The extraction reuses the exact source RadarHost, compiler, area and label
visuals, keyboard hold, tap focus, entrance CSS/resources, ResizeObserver,
controlled focus and reduced-motion listener. Native Mount.makeStream owns the
host and forwards typed configuration changes; its scope releases the host and
its resources. It emits source focus observations as typed component events.
Native SVG and a permanently accessible metric/series table provide server
content. Hydration mounts one source host and hides the geometry fallback. The
server uses 400px when size is omitted/zero; the client follows original fluid
parent sizing. Set size explicitly when fixed server/client geometry is required.

Import `./styles.css` and canonical `./renderer-styles.css` before Tailwind, and
scan the installed chart source; no copied renderer stylesheet is needed.

Verification commands:

- `bun run charts:build` (shared TypeScript build and Foldkit runtime import guard)
- `bunx tsrs --noEmit -p effect-ui/charts/radar-engine-tsconfig.json`
- `bunx tsrs --noEmit -p effect-ui/charts/radar-tsconfig.json`
- `bun effect-ui/charts/radar-browser-render.ts`
- `bunx vite build --config effect-ui/charts/radar-browser-vite.config.ts`
- `node effect-ui/charts/radar-browser-test.mjs URL`

Production receipt `radar-browser-receipt.json` and PNG record 2 source polygons,
8 points, unique ids, accessible 4-row metric table, keyboard focus/navigation,
native hover event and paint, stable chart/polygon identity with updated geometry,
controlled hover, retained fixed resize to 320px, fluid square resizing to 600px,
complete reduced-motion rendering, clean unmount, and unmount during an entrance
with two still-incomplete source polygons. Browser errors/console are
empty. Native server geometry is checked by real HtmlServer rendering, not raw
HTML injection. Both actual source integration and native component strict-check.

Remaining evidence gaps: original-upstream/all-pages screenshot comparisons,
full existing regression matrix, pointer/touch matrix, motion-replay variants and
clean published-registry consumer are parent integration work. This focused
receipt establishes the native contract and observable lifecycle; it does not
claim full visual parity or publish either registry/showcase.
