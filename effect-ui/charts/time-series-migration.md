# TimeSeries report contract

Effect 4.1.6 and Effect UI 22128c656d2aa86ced33a2d28abe1e226de52bad.
The consumer continues to import `TimeSeriesChart` and `TimeSeriesProps` from
`@effect-ui-visuals/charts/time-series`. Import chart `styles.css` plus the
existing `renderer.css`; the latter provides the original Bklit resource,
focus, tooltip and physical reveal styles. No new peers or CSS export are needed.

## Preserved and added API

Existing `{date: number, value: number}` data with `kind`/`color` and optional
mixed `series` remain valid. `date` remains required and numeric, so existing
`point.date: number` code keeps its type. Series kind remains `line | area`.
Values can now be null or absent; those observations become actual path gaps,
without coercing null to zero. `category`/`detail` and other string metadata
survive schema encoding, SSR and hydration. Selected series values are numeric;
strings are metadata, not a replacement for numeric observations.

For the checked Agent Stats `CartesianRow`, use
`data: rows.map((row) => ({...row, date: row.epoch}))`, and `xDataKey: 'epoch'`.
This explicit adapter preserves the existing numeric-date consumer contract.
The original `nativeCartesianRows` removes null observations; the cohort also
handles retained null values by omitting them from the original mark compiler.
Application data remains unchanged for tooltip and accessible table output.

- Series adds `yAxisId` and `unit`. `label` now names tooltip rows as well as
  table columns. Unit names match the checked report presentation: number,
  percent, currency, credits, tokens, users, requests and creditsPerUser.
- `unit` and `secondaryUnit` provide root defaults. `yAxes` supplies
  `{yAxisId, orientation, domain, unit, numTicks, formatLargeNumbers}`.
  Series unit overrides its axis unit, which overrides the corresponding root
  unit. Bounds pass through the original strict finite/increasing validation.
- `referenceAreas` accepts primitive original bounds/paint/marker fields,
  including equal `y1/y2` for report reference lines and `yAxisId`. X bounds
  are epoch milliseconds. Pattern resources and callbacks are not accepted.
- `tooltip: {}` enables the original tooltip. Default rows use series labels,
  colors and units; an available detail string becomes the final label-only row.
  `titleDataKey` selects a metadata title; otherwise the original date title is
  used. `detailDataKey` defaults to detail; `includeDetail: false` suppresses it.
- `tooltip.rows` replaces those defaults with serializable rows:
  `{label?, labelDataKey?, color?, dataKey?, value?, unit?, hideIfMissing?}`.
  Explicit static value/label/color/unit win; a matching series supplies its
  default label/color/unit. Strings pass through; numeric values use the report
  formatter. `labelDataKey: 'detail', value: '', hideIfMissing: true` preserves
  the original custom detail row placement without a callback.
- Formatting follows the checked report: English, at most two fractional
  digits; currency is USD; percent values are percentage points (`12.5%`,
  without multiplying by 100); null/missing/nonfinite values display Unknown.
  Other unit names use number formatting. `formatTimeSeriesValue` exposes the
  same formatter. Without a selected unit, SSR table numeric cells retain
  their full original decimal text.
- `fallbackTableRowLimit` is an optional nonnegative integer. The accessible
  fallback table shows the first N observations and includes the shown and
  total row counts when truncated. The fallback SVG and live chart still use
  all rows. Omit the limit to render the complete table.
- `animationDuration`, `yDomainTween`, `yDomainTweenDuration`, `status`, margin,
  ariaDescription, xAxis and revealSignature are explicit props. Existing
  entrance default is 500ms; Agent Stats passes 280ms and yDomainTween false.
  The original physical reveal and original domain frame share one renderer.
- `responsive: true` with omitted width opts into source container measurement
  and ResizeObserver. The existing fixed default remains 640 × 300. Report
  consumers should pass responsive true and height 280 or 460. With no height,
  a positive numeric `aspectRatio` reserves and measures the plot at that ratio
  in SSR and the live renderer. Explicit height takes precedence.
- `loadingLabel` labels a loading chart. Pass an empty string to hide it.
- `eventMarkers.items` accepts epoch-millisecond `date`, text `icon`, `title`,
  optional `description`, `color`, `href` and `target`. The renderer groups items
  at the same timestamp and uses its existing hover fan and pointer activation.
  `size`, `showLines` and `maxFanned` configure the marker layer. To expose
  marker titles and links to keyboard and assistive technology users, compose
  a semantic event list alongside the chart using the same items.

```ts
TimeSeriesChart(h, {
  key: 'report',
  props: {
    id: 'report',
    kind: 'line',
    ariaLabel: 'Spend and participation',
    data: rows.map((row) => ({ ...row, date: row.epoch })),
    xDataKey: 'epoch',
    responsive: true,
    height: expanded ? 460 : 280,
    animationDuration: 280,
    yDomainTween: false,
    unit: 'currency',
    secondaryUnit: 'percent',
    series: [
      {
        dataKey: 'v:spend',
        kind: 'line',
        label: 'Spend',
        color: '#123456',
        showMarkers: true,
        fadeEdges: false,
      },
      {
        dataKey: 'v:participation',
        kind: 'line',
        label: 'Participation',
        color: '#654321',
        yAxisId: 'right',
        fadeEdges: false,
      },
    ],
    yAxes: [
      { yAxisId: 'left', orientation: 'left', unit: 'currency' },
      { yAxisId: 'right', orientation: 'right', unit: 'percent', domain: [0, 100] },
    ],
    tooltip: {},
  },
  onEmit: { FocusChanged: Message.Focused, PhaseChanged: Message.Phased },
})
```

`TimeSeriesEvents` emits FocusChanged(index or null) and PhaseChanged with the
original eight phase names. This is a regular native child: no Foldkit recipe,
Block, Layer, RequestedConfigure message or application query/cache is owned
by the chart. Stable component key/id retain renderer and SVG across props,
status and dimension changes. Scoped Mount.makeStream follows typed props.

## Additional layers

`patternAreas` adds hatched overlays to a series. `projectionLines` takes finite epoch-millisecond forecast points and can pair them with `terminalMarkers`. A reference band can display a label at its right edge.

Use `SegmentTimeSeriesChart` for drag selection. It uses the same data, tooltip and renderer contract. Its `SelectionChanged` event reports inclusive row indices while the gesture is active and reports `null` when the selection clears.

## Ownership and source provenance

`bun run charts:build` builds engine.js from shared TypeScript geometry,
font measurement, TimeSeriesDomainFrame, physical reveal, phase reducers and
scoped resources derived from OSS dbb577c. Framework-independent runtime
modules are separate from Foldkit view clients. The reducer uses typed object
updates directly, and the build rejects Foldkit runtime imports before emitting
code. engine-entry.ts itself is included in strict source typecheck.

The native owner narrows source motion for reduced preference: effective reveal
is instantaneous; the original domain frame already respects the preference.
The source-derived native tooltip adapter passes the supported user-motion
capability to its panel resource and disables entry/position motion when
reduced. Hover followers are focused from a cleared source occurrence so their
new targets jump. The native owner removes its media listener on release.
The original motion contract stays in the shared source.

Runtime source graph: time-series.ts, time-series-props.ts,
time-series-format.ts, time-series-server.ts, time-series-tooltip.ts,
engine.js/engine.d.ts, and existing server-scene.ts. Generation-only inputs
include engine-entry.ts, time-series-native-tooltip.ts and scripts/native/charts.ts.
No runtime relative import leaves the cohort directory.

## Verification and limits

Commands:

```sh
bun run charts:build
bunx --no-install tsrs --noEmit -p effect-ui/charts/time-series-tsconfig.json
bun test effect-ui/charts/time-series.test.ts effect-ui/charts/contract.test.ts
bun effect-ui/charts/time-series-browser-render.ts
bunx --no-install vite build --config effect-ui/charts/time-series-browser-vite.config.ts --outDir /tmp/oss-time-series-final-build
bunx --no-install vite preview --config effect-ui/charts/time-series-browser-vite.config.ts --outDir /tmp/oss-time-series-final-build --port 5442
node effect-ui/charts/time-series-browser-test.mjs http://127.0.0.1:5442/time-series-browser.html "$PWD/effect-ui/charts/time-series-production-receipt.json"
node effect-ui/charts/time-series-browser-test.mjs http://127.0.0.1:5442/time-series-browser.html "$PWD/effect-ui/charts/time-series-production-reduced-receipt.json" reduced-motion
```

The server cases cover nullable Line/Area segments, metadata, formatted table,
secondary currency/percent axes and source reference lines. Existing plain and
mixed-series geometry contracts still pass. The production browser cases record
actual RAF samples for requested 280ms entrance and source domain updates,
assert keyboard default/custom tooltip rows and real parent event delivery,
resize a responsive chart while retaining its SVG, exercise loading transitions,
and assert zero retained surfaces/animations/errors on release.

This is scoped report qualification. Full upstream screenshots/all-pages,
other engines, custom JS formatter/content callbacks, pattern resources,
controlled brush/legend APIs and every touch/selection interaction are not
qualified by these cases. Ramka maximization belongs to parent integration;
this cohort proves identity through data, status and container resizing.

Final local receipts: `time-series-production-receipt.{json,png}` and
`time-series-production-reduced-receipt.{json,png}`. Normal production recorded
16 partially revealed frames and 267.1ms from first partial width to settled
for a requested 280ms reveal. Domain update produced 19 distinct paths; the last
change was 313.1ms after dispatch, including async commit/RAF scheduling.
Reduced production recorded no partial reveal frames, one final domain path,
and a plain tooltip body across 23 sampled hover frames (two discrete position
updates, with no intermediate body transform/opacity animation). Responsive
resize reprojected 1232px to 480px while retaining the same SVG. Both runs passed
unit/detail tooltip text, null gaps, reference line, parent focus event,
loading announcement, status identity and zero-resource/error teardown checks.

Strict source typecheck and formatting pass. Server tests: 5 passed, 82
assertions (the existing 68 plus 14 report assertions). Final fixture build:
901 modules; JS 612.93kB / 208.37kB gzip; CSS 410.91kB / 57.52kB gzip. These are
whole-fixture totals with the complete source renderer stylesheet and source
scan, not an incremental Agent Stats bundle measurement.
