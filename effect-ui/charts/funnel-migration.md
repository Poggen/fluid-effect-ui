# Native Funnel cohort

Source: OSS `dbb577cd43f4bf5771e309bed2ab5a0777485748` checked Bklit/TanStack Funnel compiler and renderer. Runtime: `@effect/ui` `22128c656d2aa86ced33a2d28abe1e226de52bad`, Effect `4.1.6`.

Import `FunnelChart`, `FunnelEvents`, `FunnelChartProps`, `FunnelStage`, and `FunnelEnterTransition` from `./funnel` (root integration owned by the migration coordinator). Use the shared chart stylesheet plus the reduced-motion override in `funnel-styles.css`; this file currently imports the complete checked source stylesheet through `renderer-styles.css`.

```ts
FunnelChart(h, {
  key: 'overview-funnel',
  props: {
    id: 'overview-funnel',
    data: rows.map((row) => ({
      label: row.label,
      value: row.value,
      color: row.color,
      displayValue: formatValue(row.value, unit),
    })),
    ariaLabel: title,
    hoveredIndex: segment,
    enterTransition: { type: 'tween', duration: 0.28 },
    staggerDelay: 0.04,
  },
  onEmit: { HoverChanged: Message.FunnelHovered },
})
```

`HoverChanged` carries `{ index: number | null }` for mouse/touch and keyboard focus. It replaces `onHoverChange` and Agent Stats' `MountedFunnel`/custom DOM event wrapper. The original Funnel has no independent tooltip component; consumers can retain presentation of tooltip/detail rows from this event and their own data. `hoveredIndex` is optional for internal focus, `null` clears controlled focus, and a number selects that stage. Keep component `key` and `id` stable over data updates and shared-element maximization. Changing `id` while mounted throws. No setup Layer is required.

Props are serializable schemas. Original layout, grid, colors/gradients, labels, orientation, layers, gap, curved/straight edges and explicit transitions remain. Callback `formatValue` becomes per-stage `displayValue` or `valueFormat` (`Intl.NumberFormatOptions` schema) plus `locale`; callback `formatPercentage` becomes `percentageFormat`. Percent-format mode receives a fraction, preserving displayed 0–100% values. Defaults retain `en-US` value grouping and rounded percentages. `FunnelEnterTransition` accepts tween/spring, finite durations and named/numeric easing, not executable easing functions. Layers must be positive integers; data values must be finite.

Remaining public capability gap: arbitrary `renderPattern(id, color): SVGElement` callbacks are not accepted by this serializable cohort. No existing checked radar/funnel fixture uses them. Consumers requiring custom patterns need a future declarative resource contract; do not silently drop this prop. No original upstream React browser comparison was performed in this worker; the measured comparison is against the unmodified checked OSS FunnelHost.

`Mount.makeStream` owns the host, ResizeObserver, focus/tap listeners, source Motion values, spring/WAAPI work, reduced-motion listener and one scoped surface. Updates retain the renderer and keyed SVG nodes. SSR uses the original pure compiler and native Effect UI SVG nodes; hydration hides the fallback only after acquiring the live host. Cleanup destroys the host and restores/removes its owned surface. Reduced-motion honors initial and live preference changes, disables source label CSS animations, ends entrance/pop work and retains focus interaction.

## Verification

- `bunx --no-install tsrs --noEmit -p effect-ui/charts/funnel-tsconfig.json`
- `bunx --no-install oxlint effect-ui/charts/funnel*.ts --format json`
- `bun test effect-ui/charts/funnel.test.ts`: 2 passing tests, 10 assertions; SSR grouped/vertical labels, gradient and accessible description; empty SSR.
- `bun run charts:build` generates the standalone checked source engine; no Foldkit runtime imports survive. Browser source original is used only by the explicit comparison fixture.
- `bun effect-ui/charts/funnel-browser-render.ts`
- `bunx --no-install vite build --config effect-ui/charts/funnel-browser-vite.config.ts`
- `bunx --no-install vite preview --config effect-ui/charts/funnel-browser-vite.config.ts`
- `node effect-ui/charts/funnel-browser-test.mjs http://127.0.0.1:5437/funnel-browser.html /absolute/path/funnel-production-receipt.json`

`funnel-production-receipt.json` records production SSR/hydration, 9/9 exact checked-source paths and exact label text/positions at 640px, unique ids, hidden fallbacks, host/SVG/path identity under data updates, keyboard indices 1 then 2, controlled focus, six remounts, release of all owned surfaces/animations, initial and live reduced motion and zero browser errors. `funnel-production-receipt.png` is the visually inspected production screenshot. It shows native horizontal/vertical variants and the independent checked source below; the updated native chart is controlled to stage 1.

This worker does not claim a complete original-upstream all-pages matrix, clean consumer install, shared-element Ramka integration or repository-wide gate. Those are coordinator-owned integration checks.
