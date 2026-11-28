# Native Effect UI Choropleth

Local cohort: UI `22128c656d2aa86ced33a2d28abe1e226de52bad`, Effect4.1.6.
Renderer/compiler source: checked OSS `dbb577c`. Direct geo dependency: `d3-geo`3.1.1.

## Install and use

Distribute `choropleth.ts`, `choropleth-props.ts`, `choropleth-server.ts`,
`choropleth-engine.js`, `choropleth-engine.d.ts`, and shared `server-scene.ts`.
Import the cohort's canonical `renderer.css` before Tailwind; this family adds no CSS copy.
Native component mounts need no setup Layer or custom-element registration.

```ts
import { ChoroplethChart } from './charts/choropleth'

ChoroplethChart(h, {
  key: 'regions',
  props: {
    id: 'regions',
    data: featureCollection,
    center: [0, 0],
    scale: 230,
    zoomEnabled: true,
    graticule: { stroke: 'var(--border)' },
    tooltip: { valueKey: 'value', suffix: ' users' },
    ariaLabel: 'Regional demand',
    ariaDescription: 'Demand in the selected regions',
  },
  onEmit: {
    HoverChanged: Message.Hovered,
    TransformChanged: Message.Transformed,
  },
})
```

The existing gallery data is `effect-ui/showcase/src/assets/world.json`. Decode it with
`ChoroplethData`; gallery-equivalent props are `scale:50`, `zoomEnabled:true`,
`graticule:{stroke:'var(--border)'}` and `tooltip:{}`.

## Public contract

- Stable `id` and native component `key` preserve the original renderer/SVG/path identity. The chart sizes responsively from its container and `aspectRatio` (default16/9); SSR starts at630px, as the checked source did.
- `data` accepts all seven GeoJSON geometry types: Point,MultiPoint,LineString,MultiLineString,Polygon,MultiPolygon,GeometryCollection. Feature ids and arbitrary JSON properties are retained; null properties produce the source's empty-name/value fallback. Foreign fields outside properties, such as bbox, are omitted by the serialized schema.
- Margin,animationDuration,enterTransition,revealSignature,aspectRatio,scale,center,translate,zoomEnabled,zoomMin,zoomMax,className,ariaLabel and ariaDescription retain their source meanings. Source tween/spring fields and easing arrays pass through unchanged.
- Source feature carrier becomes `feature:{fill?,stroke?,strokeWidth?,fadedOpacity?,colors?,patterns?,patternIds?}`. `colors` and `patternIds` align with feature indices, replacing getFeatureColor/getFeaturePattern callbacks. Compute values before passing props. A null patternId uses the feature color. Pattern resources use SVG tag/attributes/children data; resource ids are scoped independently for SSR and each live chart.
- Graticule carrier becomes `graticule:{stroke?,strokeWidth?,step?}`. Omit it to omit graticule geometry.
- Tooltip carrier becomes `tooltip:{nameKey?,valueKey?,valueLabel?,locale?,maximumFractionDigits?,prefix?,suffix?,className?,panelStyle?,backgroundColor?}`. Omit it to disable the tooltip. Defaults read properties.name and properties.value; nonnumeric values omit the value row. Precompute custom labels/readings into metadata to replace callback getters. Source default content geometry, indicator, typography, spring positioning and style merging are retained. Arbitrary NativeContent tooltip render functions are not serialized.
- `initialZoom:{scale,x,y}` replaces the uniform affine initialZoom matrix at mount. Skew was unused by the source; separate scaleX/scaleY become one uniform scale.
- `hoveredIndex:number|null` and optional `hoverRevision` replace RequestedHover. They are programmatic focus requests; local pointer/keyboard interaction remains owned by the map. Change the index or increment hoverRevision to issue another request, including the same index after local interaction.
- `transform:{scale,x,y}` and optional `transformRevision` replace RequestedTransform. Change the matrix or increment its revision to reissue the same target (for example Reset after another wheel gesture). These are programmatic requests, not an authoritative controlled transform that suppresses local gestures.
- Events are `HoverChanged:{index:number|null}` and `TransformChanged:{scale,x,y,dragging}`. They include native user interaction and applied programmatic changes. Stable initial transform notifications may occur at mount.
- `choroplethProjection(props,{width,height})` reuses the checked source context projection for external overlays: featurePaths,featurePath(index),geometryPath(geometry),projectPoint([longitude,latitude]),unprojectPoint([x,y]). The caller supplies its current dimensions and transform. This replaces projection/context hooks without exposing child state or DOM refs.

## Ownership

`Mount.makeStream` acquires/releases the original ChoroplethHost and forwards prop changes.
The scoped native adapter owns its tooltip body, serialized data access and source observation reducer.
The source still owns Mercator paths, geographic containment/visible-piece focus,
keyboard hold/tap, feature entrance/highlight, pointer freeze during drag,
wheel/pinch/drag transforms and source tooltip anchor/spring resources.
SSR uses the same source chart definition/compiler expressed through native `serverScene` SVG,
with native pattern definitions and initial-transform CSS variables.
Unmount destroys source resources, listeners, timers and tooltip observers and removes only this instance's live surface/body.

## Verification

```sh
bunx --no-install tsrs --noEmit -p effect-ui/charts/choropleth-tsconfig.json
bun run charts:build
bun effect-ui/charts/choropleth-browser-render.ts
bunx --no-install vite build --config effect-ui/charts/choropleth-browser-vite.config.ts
bunx --no-install vite preview --config effect-ui/charts/choropleth-browser-vite.config.ts --host 127.0.0.1 --port 5437 --strictPort
node effect-ui/charts/choropleth-browser-test.mjs
node effect-ui/charts/choropleth-pointer-test.mjs
node effect-ui/charts/choropleth-browser-test.mjs http://127.0.0.1:5437/choropleth-browser.html reduced-motion
node effect-ui/charts/choropleth-pointer-test.mjs http://127.0.0.1:5437/choropleth-browser.html reduced-motion
node effect-ui/charts/choropleth-parity-test.mjs http://127.0.0.1:5396/charts/choropleth
```

Production browser receipts cover SSR/hydration (4 static paths,5 live paths including the source highlight),
accessible label/description, actual changed projection retaining SVG/path identity,
Home/Arrow keyboard traversal and updated native tooltip values,
programmatic focus/zoom/reset, repeated reset after local interaction, independent instance cleanup/remount.
Normal and reduced-motion modes pass.

Separate Playwright Chromium receipts use real mouse/wheel input:
wheel scale1→1.05; drag x−22.5→27.5; release clears dragging; renderer identity remains;
removing one map preserves the other. The agent-browser suite also dispatches explicit DOM wheel/drag events
because version0.41.2 targets its standalone mousewheel command at0,0.

Checked Foldkit production comparison uses the same world GeoJSON/Mercator projection/graticule and matching viewport:
177 path d/key/fill/stroke/transform records,566x318.375 dimensions and viewBox match exactly.
This is settled geometry/paint metadata parity, not a pixel-diff or frame-by-frame animation claim.
Chart screenshots retain the page's own theme (Foldkit dark/native light).

`choropleth-projection-receipt.json` records the exported overlay projection probe:
[0,0] projects to[315,227.1875] in the630x354.375 default viewport with center[0,0],
and unprojects to[0,0].

## Explicit unverified variants

The retained source supports pinch/touch, multi-touch drag handoff, geographic clipping/holes,
custom SVG pattern fills, custom spring/partial easing, zoom bounds and replay/resize.
Those individual variants were not all independently replayed in this worker's new browser receipts;
the checked source's existing regression suite remains the evidence for their retained engine behavior.
All seven geometry variants are accepted by the new schema; the production route comparison exercises
Polygon/MultiPolygon world data, and the pure projection probe exercises Point.
No new original React upstream screenshot run was made here.

Full repository/consumer/public-registry gates and showcase route integration are owned by the parent migration task.
Nothing was published or deployed by this worker.
