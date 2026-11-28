# Bklit guide contracts

The local Effect UI cohort adds `bands`, `weekends`, `deadlines` and `trendLines`
to `TimeSeriesProps`. Bar and Composed use serializable layer kinds `weekends`,
`deadline` and `trendLine`; Composed also accepts `band`. Band is a time-series
range, so Bar rejects it in its public schema. Import the `Band`, `BandStroke`,
`Weekends`, `Deadline`, `TrendLine` and `GuidePattern` schemas from `time-series`.
The ordinary chart and renderer styles remain sufficient.

```ts
TimeSeriesChart(h, {
  key: 'project',
  props: {
    id: 'project',
    ariaLabel: 'Delivery progress',
    kind: 'line',
    data,
    series: [{ kind: 'line', dataKey: 'completed' }],
    bands: [{ lowerKey: 'low', upperKey: 'high', label: 'Expected range' }],
    weekends: [{ utc: true }],
    deadlines: [{ date: Date.UTC(2026, 9, 15), label: 'Due Oct 15' }],
    trendLines: [{ dataKey: 'completed', strokeStyle: 'gradient', fadeEdges: true }],
    tooltip: {},
  },
})
```

Data and deadline dates cross the Effect UI boundary as epoch milliseconds.
Bar date columns may use ISO date strings and `dateKey`. Callers calculate
Bollinger upper/lower values in their data owner; null warm-up observations split
the band. Serializable `curve` on Band selects `natural`, `linear` or `monotone`
instead of accepting a d3 function. The default remains natural. The guide
contracts carry no function-valued JSX children or event callbacks.

Bands contribute both bounds to their Y-axis domain. A band can render without
a central series (`series: []`), retains an accessible range column in SSR and
supplies keyboard/pointer focus points at its bounds. Its default tooltip row
shows low–high, with one following dot on each edge. `showInTooltip: false`
removes the row and those focus contributions. Solid, gradient and current
upstream patterns, negative crossing fills, edge overrides and four-side masks
share the same geometry in server and browser rendering. Pattern cells and
negative crossing clips use actual SVG resources; no tiled opacity approximation
is used.

Weekends use the upstream local-calendar/DST or UTC calculations, visible-domain
clipping and minimum day width. Consecutive categorical weekend slots merge;
horizontal Bar shades rows. Composed midnight columns choose centered daily
bands for `align: 'auto'`. Deadline fills and fades remain pinned to their data
region during domain changes, and labels flip near the right edge. Horizontal
Bar omits Deadline, matching upstream.

Trend lines use mean-centered least squares, ignore non-finite values and skip
fits with fewer than two distinct X positions. Time charts fit epoch time; Bar
fits category index and swaps axes when horizontal. Gradient and fade vectors
follow the actual fitted endpoints. Guides use chart-owned mounts and resources,
retain SVG identity on updates, release resources on unmount, and respect user
reduced motion. Weekends, Deadline and TrendLine fade in over 420ms; Bar trend
entry waits for its bars. `animate: false` on TrendLine disables its motion.

This guide qualification covers Line, Area, Bar and Composed. Candlestick does
not yet expose these new guide arrays. No Candlestick guide parity is claimed.
The exact original React composition API is intentionally replaced by the
serializable contracts above.

Owner receipts are `.audit/parity16/guides/`. The normal showcase routes and
upstream visual comparisons are qualified separately by the cohort owner.
