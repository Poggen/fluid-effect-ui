# Native Effect UI Sunburst

Local cohort: `@effect/ui` 22128c656d2aa86ced33a2d28abe1e226de52bad, Effect4.1.6.
Checked geometry/renderer source: OSS base `dbb577c`. This module has no Foldkit runtime dependency.

## Consumer contract

Install/copy `sunburst.ts`, `sunburst-props.ts`, `sunburst-engine.js`, and
`sunburst-engine.d.ts`, with the cohort's canonical `renderer-styles.css` and
its declared TanStack Charts/Motion dependencies. Import renderer CSS before Tailwind.
No setup Layer or custom-element registration is required.

```ts
import { SunburstChart } from './charts/sunburst'

SunburstChart(h, {
  key: 'revenue',
  props: {
    id: 'revenue',
    data: hierarchy,
    size: 440,
    labels: {},
    breadcrumb: true,
    hint: true,
    ariaLabel: 'Revenue by business area',
  },
  onEmit: {
    FocusChanged: Message.FocusChanged,
    HoverChanged: Message.HoverChanged,
  },
})
```

- Keep `id` and component `key` stable while mounted. Changing data updates the same renderer and SVG/path nodes. Changing `playKey` explicitly replays the source entrance.
- `data`: recursive `{name,value?,color?,fill?,children?}`; source tree aggregation and arc indices are preserved. `buildArcs(data)` exposes the original aggregation, arcs, rootId, maxDepth, total and focusById; it accepts readonly trees.
- Existing size, hoverPop, padding, enterTransition and enterStaggerScale retain their source semantics and units. Tween easing and spring fields pass through unchanged.
- Carrier children become serializable props: `segments:[{index,color?,fill?,fillOpacity?}]`, `center:boolean`, `labels:{fontSize?,fill?,stroke?,strokeWidth?}`. Center defaults enabled; labels require `labels:{}`. Source center/labels className props were accepted with no effect and are omitted.
- Breadcrumb and hint default enabled; set `breadcrumb:false` for the current gallery presentation. Both are native Effect UI views; the hint remains an aria-live polite region and the breadcrumb contains real keyboard-accessible buttons.
- `focusId` and `hoveredIndex` retain controlled semantics. `FocusChanged:{id}` and `HoverChanged:{index:number|null}` replace callbacks/outMessages. With controlled props these are requests: the parent must update its prop. Without controlled props the scoped owner applies the interaction and emits a notification.
- Foldkit recipe namespaces, block models, mount Layers, revision messages and callback child renderers are removed. For custom external breadcrumb/hint composition, use controlled focus/hover props plus emitted events and `buildArcs`; arbitrary Foldkit NativeContent is not a component prop.

## Ownership

`Mount.makeStream` owns the original checked SunburstHost under acquireRelease;
its changes stream updates props/actions without replacing the renderer.
The host retains original path geometry, layered renderer, enter/zoom timing,
hover growth, keyboard hold/tap behavior, focus handoff and reduced motion.
The scoped adapter translates host observations into native Effect UI messages.
A scoped MutationObserver keeps custom accessible labels on asynchronous renderer layers.
Unmount disconnects that observer, destroys the host, cancels its source timers/listeners,
and removes only its live surface. Native hydration owns the fallback and breadcrumb/hint.

## Verification

Commands from repository root:

```sh
bunx --no-install tsrs --noEmit -p effect-ui/charts/sunburst-tsconfig.json
bunx --no-install tsrs --noEmit -p effect-ui/charts/sunburst-engine-tsconfig.json
bun run charts:build
bun effect-ui/charts/sunburst-browser-render.ts
bunx --no-install vite build --config effect-ui/charts/sunburst-browser-vite.config.ts
bunx --no-install vite preview --config effect-ui/charts/sunburst-browser-vite.config.ts --host 127.0.0.1 --port 5426 --strictPort
node effect-ui/charts/sunburst-browser-test.mjs
node effect-ui/charts/sunburst-browser-test.mjs http://127.0.0.1:5426/sunburst-browser.html reduced-motion
node effect-ui/charts/sunburst-parity-test.mjs http://127.0.0.1:5396/charts/sunburst
```

Production receipts cover native SSR/hydration (4 fallback paths,9 live paths),
custom accessible label, actual prop-driven geometry change, retained host/path/renderer identity,
Home/Enter drill-down, Escape focus handoff, native breadcrumb click,
controlled focus/hover event-to-prop roundtrip, unmount/remount, and normal/reduced motion.
Both strict component and extraction-source dependency closures typecheck.

`sunburst-parity-receipt.json` compares the same checked Studio hierarchy at260px:
17 path `d`/transform pairs,8 text labels, and260x260 dimensions match exactly
between the checked Foldkit production route and native production fixture.
This proves settled geometry/label parity; it is not a frame-by-frame motion or pixel-diff claim.
The chart crops deliberately show their respective page themes (Foldkit dark/native light).

## Remaining scope

- Native SSR fallback is a settled SVG overview of the source public arc geometry. It does not reproduce the original renderer's entering layered prerender or include live labels/hub; hydration replaces it with the exact source renderer. Interactive/native client geometry is compared above.
- Arbitrary custom breadcrumb/hint render functions and context hooks are intentionally an explicit composition-contract migration, not mechanically serialized.
- Source hierarchy-geo fixture variants (spring/linear/partial entrance, per-segment opacity override, custom labels, controlled hover and resize/replay) remain supported by the public data contract but are not all independently browser-replayed in these new receipts. Existing checked source regressions remain authoritative for the retained engine.
- No new original upstream React screenshot comparison was produced by this worker. The exact checked port engine and checked Foldkit production route were used.
- Choropleth was not modified or claimed migrated by this worker.
