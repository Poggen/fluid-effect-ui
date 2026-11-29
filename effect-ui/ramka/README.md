# Local Effect UI Ramka cohort

The local Effect UI Ramka registry includes **Maximize** for one chart and **Lightbox** for multi-item galleries. See the [native gallery contract](src/gallery/README.md) and [eight examples](../showcase/src/ramka-demos.ts).

Runtime cohort: Effect 4.1.6; `@effect/ui` source snapshot `22128c656d2aa86ced33a2d28abe1e226de52bad` (package metadata version 0.0.0). Resolve the root's exact snapshot dependency; do not install an unpinned package merely because its metadata matches 0.0.0. Import the source index and `src/styles.css` from this private workspace or its generated registry entry.

```ts
import { Maximize } from './ramka/index.js'
import './ramka/styles.css'

Maximize(h, {
  key: 'revenue-maximize',
  props: { id: 'revenue', label: 'Revenue chart', motion: 'live-content' },
  view: (m) =>
    m.root(h.div).children(
      m.trigger(h.button).children('Maximize'),
      m.content(h.dialog).children(
        m.close(h.button).children('Close'),
        m.stage(h.div).children(
          TimeSeriesChart(h, {
            key: 'revenue-chart',
            props: { ...chartProps, responsive: true, aspectRatio: 2 },
          }),
        ),
      ),
    ),
})
```

Render all five parts; render the chart **once**, unconditionally. Import CSS before first paint: the closed native dialog uses `display: contents` so the chart stays visible inline. Opening calls `showModal()` on that same dialog; no portal, second chart instance, reparenting, model access, or caller mount is required. The open dialog wraps Tab and Shift+Tab at the focus boundaries. Escape dismisses the dialog and restores the opener. The Effect UI scope owns the browser guards, transition resources and listeners.

Props: required `id`, `label`; optional `open`, `openLabel`, `closeLabel`, `motion` (`snapshot | live-content`, defaults to `snapshot`), `viewTransition` (`boolean` or `default | snappy | relaxed | spring`). Default accessible names are `Maximize ${label}`, `${label}` for the inline group and open dialog, and `Close ${label}`. Consumers can style all parts. Keep the stable stage mounted when changing appearance.

When `props.open` is omitted, Maximize accepts open and dismiss requests locally. Provide `open` to let the parent own accepted state, including URL or history. Map `RequestedOpen` and `RequestedClose` to the parent. Use the exported receive tags for programmatic requests. `OpenChanged {open}` reports transition start, `OpenChangeCompleted {open}` reports physical settlement, and `Failed {detail}` reports a host failure. Generation checks reject stale completion. The scoped host releases browser guards and morph resources. Reduced motion settles directly.

Choose `motion: 'live-content'` for responsive charts and cards. Keep the plot
responsive to the stage's width in both states. For Bklit TimeSeries or Cartesian
charts, pass `responsive: true` and `aspectRatio`, and omit fixed `width` and
`height`. The modal animates position, size and its rounded clip around the same
live plot. The plot redraws at the current width throughout the animation. Use
the stage for the matching inline and modal content and keep modal controls
outside it. `viewTransition` timing presets also control live motion.
`viewTransition: false` and reduced motion settle directly in live mode.

With `motion: 'snapshot'`, use `parts.expanded` for content with separate inline
and modal layout props. It changes inside the capture callback, between the two
snapshots. In live mode it changes at native modal admission and remains true
until the closing animation restores the inline layout. `parts.open` and
`OpenChanged` describe accepted state and transition start in both modes.

The gallery API uses native child props, events and the browser modal top layer. See the gallery contract for gesture and media support, SSR defaults, route-history ownership and the previous external-portal limitations.

Verification fixture: run `bunx vite --host 127.0.0.1 --port 4197` from this package and visit `/test/browser/`. This narrow fixture tests native owner composition with persistent caller content; the repository mixed consumer route owns the real Fluid/Bklit chart integration proof.
