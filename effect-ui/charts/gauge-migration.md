# Native Effect UI Gauge

Local port of checked OSS Bklit Gauge at `dbb577c`; Effect UI `22128c656d2aa86ced33a2d28abe1e226de52bad`, Effect `4.1.6`. Published sources stay unchanged.

```ts
import { Gauge } from './gauge'

Gauge(h, {
  key: 'budget',
  props: {
    id: 'budget',
    value: 65,
    centerValue: 845,
    defaultLabel: 'Requests',
    notchCornerRadius: 3,
  },
})
```

`Gauge` is a native `Html.component`, with `GaugeProps` schema. Parent owns props; no child events or child model manipulation. Keep component key and required `id` stable. Runtime `Mount` acquires the original source renderer and releases its observer, NumberFlow and notch animations with the element scope. Typed mount arguments forward prop changes to the existing host without encoding configuration into DOM attributes. The replayed initial arguments are ignored by schema equivalence. Switching source layout modes can rebuild source layout/renderer, as before.

All original serializable props remain: arc/linear orientation, notches, spacing, radius, uniform/tapered geometry, angles, gradients/fills/opacities, center value, label placement/alignment, number formatting/affixes, dimensions/minimum width, geometry scrubbing, and serializable enter transition/stagger. Optional `ariaLabel` overrides the original `Gauge: N%` label. Static gauge remains `tabindex=-1`; it does not create keyboard controls.

Application contract changes: required `id`; `GaugeBlock`/`GaugeLayer`/configuration messages become component props. Callable easing and `children` are not accepted by this serializable contract (the original source drawing ignores custom children). The source public `GaugeConfiguration` already excluded callable easing. No substitute callback semantics are promised.

`gauge-engine.js` is generated from the actual source geometry, drawing, layout, notch motion and NumberFlow using `bun run charts:build`. It has no Foldkit runtime closure. Include `gauge.ts`, `gauge-props.ts`, `gauge-server.ts`, `gauge-engine.js`, and `gauge-engine.d.ts` in the installed registry. Include/import `gauge-styles.css` with the shared original chart theme tokens; Tailwind must scan the installed chart directory for original source arbitrary utilities. Build inputs and browser fixtures are repository-only.

SSR renders the source reserve geometry/layout and source CSS notch entrance; arc center starts at 0 for the original intro roll. Hidden SSR and live SVG resources use distinct IDs (`id` versus `id-live`) to prevent hidden fallback gradients from shadowing live gradients. IDs must be unique per consumer document.

## Verification

- `bunx --no-install tsrs --noEmit -p effect-ui/charts/gauge-tsconfig.json`: pass, including native component, SSR, server tests and browser fixture sources.
- `bun test effect-ui/charts/gauge.test.ts`: 3 pass, 18 assertions. Source arc40/notch66 at65%, source responsive reserve640×487.62, fixed linear240×24/notch6, accessible formatted labels, scrubbing without entrance CSS, multiple scoped gradients.
- Production Vite fixture + `agent-browser`: SSR adopted; two live renderers;50→75 value update retained host/SVG/NumberFlow; resulting arc70 and linear35 path counts; scope release removed surfaces and detached SVG/number with0 animations; no browser errors. Receipt `/tmp/gauge-browser-results.json` from this run.390px viewport produced330px responsive linear SVG and retained fixed320px arc.
- Reduced-motion smoke: browser preference read, both renderers mount; source notch transitions have0 duration but retain stagger delay. Full normal/reduced upstream all-pages parity and WebKit remain owned by the parent migration suite.

Run browser fixture locally:

```sh
bun effect-ui/charts/gauge-browser-render.ts
bunx --no-install vite build --config effect-ui/charts/gauge-browser-vite.config.ts --outDir /tmp/gauge-effect-ui-browser
python3 -m http.server 5408 --bind 127.0.0.1 --directory /tmp/gauge-effect-ui-browser
node effect-ui/charts/gauge-browser-test.mjs http://127.0.0.1:5408/gauge-browser.html /tmp/gauge-browser-results.json
```

Observed source behavior to qualify before broad parity claims: side-placed linear labels can collapse their inline-size container to0px with original source styles; reduced-motion notch transitions retain delay; runtime media changes are only re-read by original host when orientation changes. No baseline behavior changes were hidden in this adapter. The worked fixture imports original full chart CSS to preserve palette tokens; a standalone clean-consumer Gauge install still needs shared chart stylesheet integration and parent-suite validation.
