# Native Pie and Ring local port

Local, unpublished cohort: Effect 4.1.6; `@effect/ui` 22128c656d2aa86ced33a2d28abe1e226de52bad. Source geometry, renderer, focus, springs and NumberFlow derive from OSS dbb577c. `bun run charts:build` reproduces the extraction and rejects residual Foldkit runtime imports. Historical release receipts remain unchanged.

## Exports and install contract

Import `PieChart`, `RingChart`, `PolarEvents`, `PieChartProps`, `RingChartProps`, `PieData`, `RingData`, `PieSlice`, `Ring`, `PolarCenter`, `PieResource` from `./pie-ring`. The data/configuration exports are Effect schemas; `PieSlice`, `Ring`, and `PolarCenter` are no longer Foldkit child constructors. Import `./renderer-styles.css` with the cohort's Tailwind build. The generated engine retains external `@tanstack/charts`, `d3-shape`, `motion-dom`, and `number-flow/lite`; the charts package already declares these dependencies.

```ts
PieChart(h, {
  key: 'revenue',
  props: {
    id: 'revenue',
    data: [
      { label: 'Services', value: 40 },
      { label: 'Hardware', value: 60 },
    ],
    size: 320,
    innerRadius: 60,
    slices: [{ index: 0, hoverEffect: 'grow' }],
    centers: [{ defaultLabel: 'Revenue' }],
    ariaLabel: 'Revenue share',
  },
  onEmit: { HoverChanged: ({ index }) => Message.Hovered({ index }) },
})
```

Use one stable, page-unique `id` and child key for the mounted lifetime. Keep the same node when moving a chart into Ramka; recreating the component intentionally creates a new native host. `hoveredIndex` omitted means uncontrolled native hover/focus; supplying a number or null controls the reading. `HoverChanged` emits `{ _tag: 'HoverChanged', index: number | null }` for parent mapping; it replaces `onHoverChange` and Foldkit child message forwarding. Data and options update through the native Mount argument stream. Each Mount owns the actual PieHost/RingHost, observer, source interaction controller, springs and number elements; Scope release destroys that host. There is no Query/cache requirement.

Old `children` becomes `slices`/`rings`, `centers`, and Pie `resources`. Resources currently accept declarative linear gradients (`id`, endpoints, stops); references use `url(#id)` and are scoped to the chart. SSR ids use the stable id; live ids add `-live`, preventing hidden fallback collisions. Arbitrary SVG resource callbacks, custom center rendering, generic Row extension schemas, and standalone PieCenterShell are not ported. They must not be silently converted by a codemod.

## Verification

- `bun run charts:build`: passes; Foldkit-free generated renderer engine.
- `bunx effect-tsrs diagnostics --project effect-ui/charts/pie-ring-tsconfig.json --strict --type-check`: 0 Effect errors, 0 warnings, 0 TS diagnostics; 14 public-preview API suggestions. This checks the native facade, SSR/tests and browser fixture against the generated engine declaration; it does not rerun strict diagnostics on the retained old source tree.
- `bun test effect-ui/charts/pie-ring.test.ts`: 2 pass, 9 assertions. Native server geometry (2 Pie paths, 4 Ring paths), linear gradient scoping, labels/descriptions, number formatting and controlled Ring center.
- `bun effect-ui/charts/pie-ring-browser-render.ts`, then `bunx vite --config effect-ui/charts/pie-ring-browser-vite.config.ts`.
- `node effect-ui/charts/pie-ring-browser-test.mjs http://127.0.0.1:5411/pie-ring-browser.html /absolute/receipt.json`: Chromium agent-browser hydration, scoped resources, path/NumberFlow identity across data updates, ArrowRight focus/event/reading synchronization for both families, removal and three remount cycles; no browser errors. Receipt: `pie-ring-browser-receipt.json`. Screenshot records a motion frame, not a visual-diff parity result.

## Gaps and limits

The engine retains the actual source motion; this work does not establish screenshot or timing parity against the checked Foldkit page or original upstream React page. Shared-element chart maximization, pointer/touch behavior, WebKit, responsive resizing, custom SVG resource coverage and all-page variant comparison remain to be exercised by the integrating matrix.

Inherited reduced-motion limitation: source Pie grow motion and Ring visual set `reducedMotionConfig: 'never'`; their source entrance/spring implementations do not consult the media query. The local port therefore cannot claim reduced-motion support. `geometryScrubbing: true` is an explicit immediate-geometry mode, not a transparent accessibility substitute: it also suppresses source hover/entrance semantics. This port deliberately retains the source behavior until a separately verified reduced-motion implementation is supplied.

SSR now renders geometry plus the center reserve as Effect UI builders, then hides the reserve when the scoped native host starts. The old polar server helper rendered only the center reserve. Server number markup reserves formatted text; hydration creates the retained source NumberFlow element, so initial number-element identity is intentionally not shared across SSR/client. Subsequent native updates retain it. Styles are the complete source native sheet to preserve shared focus and center dependencies; this is not a narrowed standalone CSS extraction.
