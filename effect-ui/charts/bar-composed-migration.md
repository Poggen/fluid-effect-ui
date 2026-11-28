# Native Bar and Composed cohort

Local imports: `BarChart`, `ComposedChart`, `BarChartProps`, `ComposedChartProps`,
`BarLayer`, `ComposedLayer`, `CartesianEvents`, `CartesianPhase` from `./bar-composed`. Import
`./renderer-styles.css` before Tailwind and include `@source` for this cohort.
Use the parent cohort's palette/tokens for the original theme.

Effect 4.1.6 and @effect/ui 22128c656d2aa86ced33a2d28abe1e226de52bad.
No Foldkit runtime import remains in the generated drawing/resource bundle.
`bun run charts:build` builds the checked shared definition, font
measurement, motion renderer, Bar entrance/depth/axis resources and Composed
resources. Geometry and lifecycle modules are separate from Foldkit views.
The source reducer uses typed object updates directly. The build rejects any
Foldkit runtime import before emitting code.

```ts
BarChart(h, {
  key: 'revenue',
  props: {
    id: 'revenue',
    ariaLabel: 'Revenue',
    data: [{ name: 'January', value: 20 }],
    layers: [
      { kind: 'bar', props: { dataKey: 'value', fill: 'var(--chart-1)' } },
      { kind: 'barXAxis', props: {} },
      { kind: 'yAxis', props: {} },
    ],
  },
})
```

The native components own no application data or query. Their props are
serializable schema values. `layers` replaces Foldkit recipe `children`; no
Foldkit `.configuration`/`.inputs`/renderContext adapter is installed. Composed
rows use epoch milliseconds or ISO strings in `date` by default; optional xDomain is an epoch
millisecond pair, converted to Dates only inside the original compiler.

Keep both component key and id stable. Typed `Mount.makeStream` argument changes
update the same renderer and SVG. Scoped acquisition creates original imperative
resources; scope closure destroys resources, cancels pending frames and removes
the live surface. SSR is a native Effect UI scene fallback, hidden only after
successful mount. A failed acquire removes its surface and leaves the fallback
visible. A stable fallback child keeps scene compilation separate from pointer
and keyboard tooltip updates. SSR paints use `id`; live paints use `${id}-live`,
so hidden fallback and live SVG resources never share gradient or clip IDs.

Native tooltip content uses the original hierarchy/classes and original row
compilers. Original `nativeTooltip` and its attachment lifecycle own positioning,
visibility, spring and pointer containment. The view owns tooltip content.
Child events map through `onEmit`: `FocusChanged({index: number | null})` and
`PhaseChanged({phase})`. Phase values use the original eight public ChartPhase
names. The original interaction reducers handle sweep, timing, phase deadlines,
reveal, domains, viewport, candidate and drag observations. Bar retains its
original instant status transition; Composed retains its original phase plan.
`revealSignature`, `yDomainTween` and `yDomainTweenDuration` are explicit props.

SSR includes original category labels, front precision CSS, pulse clip paths,
and square-column gradients. The source-derived column gradient helper publishes
matching SSR and live scoped definitions; gradients update with ordinary props.

## Report presentation

The same `layers` contract accepts report units with no function-valued
props. Use chart `unit` and `secondaryUnit` as defaults for the left and right
axes, respectively. Set `yAxis.props.unit` for an axis-specific format. On a
horizontal Bar, set `barXAxis.props.type` to `'number'` and its optional
`unit` to the value-axis format. Currency uses USD and percent values are
already percent points. A series can override the unit and set a display
`label`.

A `tooltip` layer can read its heading through `titleDataKey`, use a different
detail field through `detailDataKey`, and suppress the automatic detail line
with `includeDetail: false`. When `rows` is supplied, it replaces the default
series and detail rows. Use `dataKey` and inherited series formatting, or set
`label`, `labelDataKey`, `unit`, `color`, `value`, and `hideIfMissing`.
Formatted nonnumeric measurements display “Unknown”. Legacy unformatted
series keep their existing numeric output and gap behavior.

Use a `referenceArea` layer for a threshold (equal `y1` and `y2`) or a band.
Composed shares the original continuous reference-area geometry, including
optional epoch `x1` and `x2` bounds. Bar references span the categories
and use the requested vertical value scale. Horizontal Bar references follow
its primary numeric x-axis. Composed bars remain on the primary axis and may
be combined with secondary-axis lines or areas. Thresholds and bands are
clipped to the plot.

```ts
layers: [
  { kind: 'seriesBar', props: { dataKey: 'spend', label: 'Spend' } },
  { kind: 'line', props: { dataKey: 'rate', label: 'Utilization', yAxisId: 'right' } },
  { kind: 'yAxis', props: { unit: 'currency' } },
  { kind: 'yAxis', props: { yAxisId: 'right', unit: 'percent', domain: [0, 100] } },
  { kind: 'referenceArea', props: { yAxisId: 'right', y1: 80, y2: 80, stroke: '#16a34a' } },
  {
    kind: 'tooltip',
    props: {
      rows: [{ dataKey: 'spend' }, { dataKey: 'rate' }, { labelDataKey: 'detail' }],
    },
  },
]
```

## Evidence

The server suite covers grouped, stacked, horizontal, squares, perspective and
mixed Composed scenes. The horizontal case verifies formatted USD ticks and
vertical reference-band edges in the emitted SVG. The production fixture
exercises mixed-unit axes and reference geometry, named and custom tooltip
rows, detail and unknown values, keyboard traversal, stable SVG identity
through data and loading updates, and scope teardown.

Run `bun test effect-ui/charts/bar-composed.test.ts` for the server cases. To
reproduce the browser flow, create the fixture with
`bun effect-ui/charts/bar-composed-browser-render.ts`, build and preview Vite
with `bar-composed-browser-vite.config.ts`, then run
`bar-composed-browser-test.mjs` against its URL.

Function-valued accessors, custom tooltip view functions, render-context
callbacks, nested depth children and reference-area pattern resources remain
outside the serializable contract.
