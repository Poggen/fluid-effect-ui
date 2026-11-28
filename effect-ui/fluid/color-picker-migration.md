# Native controlled ColorPicker core

Local import: `ColorPicker`, `ColorPickerProps`, `ColorPickerFormat` and
`ColorPickerEvents` and `ColorSwatchItem` from `@effect-ui-visuals/fluid/color-picker`. Existing Fluid
`styles.css` supplies canonical surfaces, checkerboard, typography and menu
styles; no additional CSS import or peer package is required. Cohort pins:
Effect 4.1.6 and Effect UI/UI kit 22128c656d2aa86ced33a2d28abe1e226de52bad.

```ts
ColorPicker(h, {
  key: 'brand-color',
  props: {
    id: 'brand-color',
    value: model.color,
    format: model.format,
    label: 'Brand color',
    shape: 'rounded',
    size: 'default',
  },
  onEmit: {
    ChangeRequested: Message.ColorChanged,
    FormatChangeRequested: Message.FormatChanged,
    Committed: Message.ColorCommitted,
  },
})
```

The parent accepts or rejects value and format requests. `value` is required;
format defaults to hex. Props also include disabled, className, locale and
reducedMotion (`user | always | never`). Shape is rounded/pill/sharp; size is
default/compact. Keep component key and id stable for the mounted lifetime.

Events:

- ChangeRequested `{value, hex}`: value uses the selected HEX/RGB/HSL/OKLCH output syntax;
  hex is canonical source hex, including alpha when nonopaque.
- FormatChangeRequested `{format}`: HEX/RGB/HSL/OKLCH selection. It accompanies a
  ChangeRequested representing the same full-precision HSV in the new format.
- Committed `{value, hex}`: final drag request or committed keyboard/text action.
  This describes user intent, not proof that the parent accepted the value.

No uncontrolled defaultValue or application query/cache is owned here. Rejected
requests leave the accepted color/fields/marker in place. Achromatic hue remains
an ephemeral presentation channel when its formatted color is unchanged.

## Popover

Import `ColorPickerPopover` from `@effect-ui-visuals/fluid/color-picker-popover`.
Pass the same accepted color props and a boolean `open`. Accept
`OpenChangeRequested({ open, reason })` in the parent to show or dismiss the
popup. `triggerLabel` names the color field. `triggerShowRemove` adds a separate
button that emits `RemoveRequested()`; the parent decides when to remove it.
The popup uses the native UI Kit Popover for positioning, dismissal and focus.
The popup inherits the complete `swatches` prop and forwards the same change/commit events.

## Swatches

Pass `swatches: ['#fff', { color: 'tomato', label: 'Warm tomato' }, 'rgba(12,34,56,0.25)']`
to either picker. `ColorSwatchItem` is the exported schema/type for a string or
`{ color: string, label?: string }`. Labels name buttons and native grouped
tooltips; unlabelled buttons use `Select color <color>`. Swatches retain source
28px paints, checkerboards, hairlines, selected bands and shared hover travel.

Picks enter the scoped whole-color engine, retain achromatic hue, clear an
OKLCH hue hint, and emit `ChangeRequested` plus `Committed` in the active
HEX/RGB/HSL/OKLCH format. They never force hex mode. The parent still accepts
or rejects the value. Native buttons provide mouse, Enter and Space activation.
Disabled swatches emit neither event. Invalid paints are ignored.

Selection compares normalized lowercase hex including alpha, marking only the
first equivalent item. Numeric colors normalize during SSR; named CSS paints
resolve after mounting in the owning document through the upstream two-sentinel
canvas normalizer. Named colors therefore remain safe for SSR/hydration. The
scoped selected state uses accepted HSV hex, preserving selection when emitted
HSL/OKLCH text rounds channel precision. Browser resolutions are cached only for
current swatch entries and discarded with the scope. The controlled `value`
prop retains its existing numeric-color schema; this feature does not resolve
CSS variables or named colors in `value`.

The showcase uses this reusable API instead of a separate strip of buttons.

## Source behavior and ownership

The implementation copies the checked Fluid 200b4534 color math, numeric parse,
locale and number-input helpers under color-picker* with their license notices.
It uses the original 280px panel, 156px saturation square, nested shape radii,
HSV gradients, 18px square marker, compact hue/alpha track paint and marker
geometry, and canonical field classes/font formatting. Existing shape/size
maps and canonical Fluid styles remain shared.

The format selector is the migrated Fluid Select, with canonical pointer and
keyboard popup behavior. One private formatOpen boolean is its only open owner.
The scoped controller converts format from its accepted high-precision HSV;
50% alpha therefore converts to `0.5`, rather than round-tripping through an
8-bit hex alpha value. Format/value requests remain externally controlled.

Native markup initializes the SSR paint. The scoped controller alone paints
subsequent accepted color presentation. This prevents native view reconciliation
from overwriting high-precision HSV with byte-rounded hex-derived positions.
The latest requested HSV stays available for delayed parent acknowledgments.

A pointer capture owns each gesture. Raw moves only retain the latest sample,
using the final getCoalescedEvents sample when available. One RAF consumes the
latest point and sends at most one distinct color request. Pointer up flushes a
pending final point and sends a commit; cancellation sends no final commit.
There is no root/native message for each raw move or field draft input. Idle
square hover uses the same scoped RAF for its ghost cursor without value events.

Scope closure removes element/window/media listeners, cancels pending paint and
reconciliation frames and releases active capture. There are no cursor portals,
pointer locks or global controller registries. The bounded locale environment
memo holds source Intl formatters, not DOM or application response state.

## Core interactions

- Saturation square: mouse/pen/touch pointer positioning; keyboard arrows adjust
  saturation/brightness by 1%, Shift by 10%, clamped to source bounds.
- Hue/alpha rails: pointer positioning and keyboard arrows by 1 unit, Shift by
  10; Home/End select bounds; PageUp/PageDown use 10 units.
- Hex, RGB, HSL, OKLCH and alpha fields: source locale-aware drafts and numeric filtering, range
  clamping/rounding, Enter/blur commit and Escape restore/blur. Numeric arrows,
  modifiers and Home/End use source channel bounds. Arabic percent parsing is
  exercised in the browser regression.
- Fluid Select: actual pointer pick and keyboard open/Home/Enter selection;
  accepted and rejected color behavior remains controlled.
- Screen eyedropper: capability-detected on secure pages. The browser opens the picker directly from the button click. A result enters the same change and commit path as edited color. Disable with `hideEyedropper`. Disable, hide, and unmount cancel a pending session.
- Disabled controls block requests. Reduced preference or always policy removes
  field/control transitions; drag paint is immediate in both modes. Select
  receives the same motion policy.

## Verification

```sh
bun test effect-ui/fluid/color-picker.test.ts effect-ui/fluid/color-picker-channels.test.ts
bunx --no-install effect-tsrs diagnostics --project effect-ui/fluid/tsconfig.json --strict --type-check
bun scripts/lint.ts effect-ui/fluid/color-picker-engine.ts effect-ui/fluid/color-picker-resource.ts effect-ui/fluid/color-picker.ts
bun effect-ui/fluid/color-picker-browser-render.ts
bunx --no-install vite build --config effect-ui/fluid/color-picker-browser-vite.config.ts --outDir /tmp/oss-color-picker-final-build
bunx --no-install vite preview --config effect-ui/fluid/color-picker-browser-vite.config.ts --outDir /tmp/oss-color-picker-final-build --port 5448
node effect-ui/fluid/color-picker-browser-test.mjs http://127.0.0.1:5448/color-picker-browser.html "$PWD/effect-ui/fluid/color-picker-production-receipt.json"
node effect-ui/fluid/color-picker-browser-test.mjs http://127.0.0.1:5448/color-picker-browser.html "$PWD/effect-ui/fluid/color-picker-production-reduced-receipt.json" reduced-motion
```

SSR tests cover all six shape/size combinations, source geometry/values,
accessible controls, RGB and disabled state, and rejecting unsupported mode/value
contracts. The browser flow establishes real mouse capture, then dispatches a
600-move burst with a distinct final coalesced point. It measures resulting
change requests, parent view renders and acknowledgment of the final marker.
It also exercises real rail pointers, source keyboard increments, Fluid Select
pointer/keyboard selection, exact alpha format conversion, numeric drafts,
rejected values, disabled behavior and unmount while captured.

The migration evidence bundle contains `color-picker-production-receipt.json` and
`color-picker-production-reduced-receipt.json` under `browser-cohorts/fluid`, with matching screenshots.
Both runs passed with zero console errors. Normal/reduced runs each collapsed
600 raw moves to one change request and one parent view render. Dispatch took
1.4/1.5 ms; the final accepted marker was observed 1.6/1.5 ms after dispatch.
Both preserved exact 86.5%/15% subsequent keyboard coordinates and 0.5 alpha
when switching to RGB. Reduced mode reported 0s field transitions and zero
animations. Captured unmount left zero roots, released capture and produced zero
late changes. These are single-run local fixture timings, not statistical
comparison with the original showcase.

Source verification passed: three SSR/schema tests, 54 assertions; strict Fluid
Effect diagnostics: 145 files, zero Effect errors/warnings and zero TypeScript
diagnostics. Canonical lint passed the three changed runtime modules. The final
production fixture built 474 modules (JS 351.26 kB, gzip 120.28 kB).

## Explicit remaining scope

Remaining upstream interactions include CSS variable resolution and named-color `value` resolution,
channel tooltips, field drag/wheel scrubbing, pointer-lock cursor
portals, keyboard springs and decorative rail hover previews. All four numeric CSS formats are selectable editing modes. HSL uses integer
hue/saturation/lightness; OKLCH uses integer lightness/hue and 0.01 chroma
steps (0.1 with Shift), clamped to 0–0.4. Hue fields wrap at360 degrees.
OKLCH keeps the last accepted hue through zero-chroma edits; an external
replacement color resets that local presentation hint. Locale-aware numeric
parsing, Escape cancellation, Enter/blur commit and parent acceptance remain
shared across the four formats.

This is core Chromium behavior/performance qualification, not a full original
showcase or upstream screenshot comparison. The burst is synthetic move traffic
within an actual mouse-captured gesture; it is not a hardware polling benchmark.
The small consumer fixture does not measure the cost of an entire application
rerender. Full route/browser matrices and consumer packaging belong to the parent
migration verification. No existing published registry/showcase was changed.

## Swatches parity pass (Fluid 1f716642)

Reproduce the isolated production proof (port5486, no shared showcase output):

```sh
bun test effect-ui/fluid/color-picker-swatches.test.ts
bun effect-ui/fluid/color-picker-swatch-browser-render.ts
bunx --no-install vite build --config effect-ui/fluid/color-picker-swatch-browser-vite.config.ts
bunx --no-install vite preview --config effect-ui/fluid/color-picker-swatch-browser-vite.config.ts
node effect-ui/fluid/color-picker-swatch-browser-test.mjs
```

Receipts and Chromium/WebKit screenshots: `.audit/parity16/color/receipt.json`,
`chromium.png`, `webkit.png`; source diagnostics in `types.log`, production
build in `build.log`. Both engines pass real mouse and keyboard named/string/
alpha swatches, initial named matching, first duplicate selection, independent
external value, all four active formats, invalid paints, controlled rejection,
disabled state, popover commits/dismissal, and pointer/keyboard name tooltips.
WebKit uses Option+Tab for Safari's all-controls keyboard navigation.
The dedicated SSR test protects numeric/alpha selection and accessible disabled
markup without touching browser-only normalization. This does not establish
pixel-level screenshot equivalence or statistical drag performance parity with
upstream.

Final swatches-enabled drag regression receipts: `drag-normal.json` and
`drag-reduced.json` in the same audit directory. Each production run delivered
600 raw moves as one change request and one parent view render, observing the
accepted marker 1.6 ms after dispatch. Both released capture and produced zero
late events on unmount. These are single local synthetic-burst measurements
inside a real captured gesture; no upstream performance delta is claimed.
Final focused tests: 8 tests / 70 assertions. Strict Fluid source diagnostics:
191 files, zero Effect errors/warnings, zero TypeScript diagnostics; remaining
Effect messages are suggestions. Canonical lint passed touched runtime/demo
modules. Root owns final whole-repository and fresh-consumer gates.
