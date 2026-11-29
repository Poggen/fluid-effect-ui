# Native Accordion, Slider and Checkbox Group cohort

Pinned `@effect/ui` / `@effect/ui-kit` 22128c6 and Effect 4.1.6. Import the
modules directly plus `accordion.css`, `slider.css` and Fluid shared styles;
compile the sources with Tailwind v4 in the consumer.

```ts
Accordion(h, {
  key: 'faq',
  value: model.open,
  items: [{ value: 'one', label: 'Question', content: h.p.children('Answer') }],
  onToggled: (value) => Message.Toggled({ value }),
})
Slider(h, {
  key: 'volume',
  value: model.volume,
  label: 'Volume',
  onMoved: (value) => Message.Moved({ value }),
})
CheckboxGroup(h, {
  key: 'options',
  id: 'options',
  label: 'Options',
  value: model.options,
  items: [{ value: 'a', label: 'Alpha' }],
  onChangeRequested: (value) => Message.Checked({ value }),
})
```

Each callback maps a native child event into the caller's message. The caller
stores the accepted value; no optimistic value cache or Foldkit Layer is used.
Keep `key` and item values stable across presentation changes. Accordion defaults
to `keepMounted: true` to retain input/child state while closed. Its native kit
owns panel measurement, transition subscriptions, IDs, labelled regions and
find-in-page behavior; scoped native resources release on unmount. Checkbox
Group composes the existing native Fluid Checkbox with stable value keys and
real form inputs; selection uses string values instead of positional indices.
Its individual native inputs preserve reset defaults and request reset through
the same caller event. A group reset emits per-input requests, so callers needing
an atomic whole-group reset should handle the parent form reset explicitly.

Accordion options: `multiple`, `disabled`, `keepMounted`, `hiddenUntilFound`,
`size`, `shape`, `reducedMotion`, `highlight`, `collapsible`, `className`; item
`disabled`. Set `highlight: 'trigger'` to keep the panel background clear and
move a single tint between trigger rows. Set `collapsible: false` to keep the
last expanded item open. Supply the initial open value when an item must always
be expanded. Enter and Space activate the native buttons. Tab follows the
normal focus order. Arrow Up and Down cycle through enabled triggers, and Home
and End jump to the first and last enabled trigger. Use `AccordionHeadless` and `AccordionItem` for custom headings,
arbitrary part attributes or the native `Toggled` reason
(`trigger`/`find-in-page`).

Slider options include `min`, `max`, `step`, `largeStep`,
`minStepsBetweenValues`, `thumbCollisionBehavior` (default `none`), `disabled`,
`steps`, `showSteps`, `name`, `thumbLabels`, `shape`, `variant: compact|comfortable|pips|scrubber`, `showValue`,
`formatValue`, `valuePosition`, `valueLabel`, `reducedMotion`, `className`. Scalar and multi-thumb values retain
native Moved/Committed shape. `onCommitted` is optional. Native input labels,
keyboard arrows, Home/End, PageUp/PageDown, pointer capture and touch dragging
come from UI kit, with its scoped mount streams. The wrapper is horizontal;
vertical composition is available via `SliderHeadless`. Pips are capped at 101
rendered marks to avoid unbounded DOM for tiny uniform steps. Supply a positive `step` for a uniform grid. An explicit `steps` array supplies the numeric grid for keyboard and pointer interactions. Its marks are spaced by their numeric value; the named form value and emitted values use that grid directly. Scrubber mode enables the draggable fill handle. Click a visible value to edit it; Enter or blur accepts it, and Escape discards it.

Checkbox Group accepts `name`, `form`, `disabled`, `readOnly`, `invalid`,
`describedBy`, `size`, `shape`, `reducedMotion`, `className`. Entries accept
`disabled` and `indeterminate`; mixed state remains caller owned. Each enabled
checkbox is a native Tab stop with Space activation. This deliberately differs
from the old group-level custom roving focus; use native semantics deliberately.

## Evidence and gaps

`bun test effect-ui/fluid/accordion-slider.test.ts`: 3 passing tests, 11
assertions. SSR labels/native inputs/region linkage; real native child keyboard
updates 40→41→100, accepted value survives comfortable→compact; caller-owned
Accordion open/close retains panel content.

Real Chromium `agent-browser` smoke on the dedicated SSR/hydration fixture:
40→41 by ArrowRight, comfortable track height 32px/thumb width 2px;
compact thumb width 16px; accepted value 41 and exact input node survive the
presentation change. Accordion closes/reopens with the same input node and its
uncontrolled text `Retained`. Checkbox click accepted `true`. No browser errors.
Screenshot: `/tmp/fluid-accordion-slider-native.png` (local task evidence).
Run fixture with `bun effect-ui/fluid/accordion-slider-browser-render.ts` then
`bunx vite --config effect-ui/fluid/accordion-slider-browser-vite.config.ts`,
open `/accordion-slider-browser.html` on port 5417.

These are qualified native replacements, not measured pixel/motion parity:
Accordion moves a shared trigger tint and uses the native panel measurement with CSS easing for panel and chevron transitions. Slider still needs custom appearance objects, track hover previews, overshoot, and source thumb spring motion; pips/comfortable labels are a
simpler rendering. Checkbox Group uses native per-row controls and local selected
background rather than shared moving decoration. Consumer visual comparisons,
full pointer/range collision matrices, reduced-motion runtime measurement and
clean registry consumer verification remain with the parent migration suite.

## Compact value displays

`valuePosition: "left" | "right" | "top" | "bottom" | "tooltip"` explicitly
selects the compact presentation. Omitted, the previous bottom readout and
layout remain unchanged. `valueLabel` sets the visible prefix independently of
the required accessible `label`; `valueLabel: ""` hides only that prefix.
`showValue: false` suppresses the readout/editor/bubble. `formatValue` also
supplies the real native input's `aria-valuetext`, preserving units for AT.

Positioned readouts reserve the formatted endpoint widths at the source
semibold weight. Click a value to focus/select its raw numeric draft; formatted
units are never parsed back. Enter/blur proposes a clamped, grid-snapped value
through `onMoved`, followed by `onCommitted` if provided. Escape or an invalid
draft cancels. Range editors respect neighboring thumbs and the configured
minimum step gap. Enter/Escape return focus to the corresponding native range input; blur
preserves the destination focus. Normal arrows/Home/End remain owned by UI kit.

Tooltip readouts attach to the actual native thumb, so they share its numeric
position, pointer capture and RTL placement. Hover, native focus or dragging
opens them with the checked source fast opacity/4px spring; exit uses the quicker source
tween and live reduced-motion changes settle immediately. Each tooltip's
scoped mount owns and releases its own listener/animation subscriptions. There
is no parallel value owner or global frame pump. Keyboard-focus visibility
is an accessible extension beyond upstream's pointer hover/press bubble.

Remaining parity limits: arbitrary step lists require correct numeric-position
pointer snapping and index-walking keyboard semantics, which UI kit does not
expose as a single public adapter; the wrapper does not substitute equally
spaced indices. The comfortable scrubber and source thumb/track springs remain
separate work. Positioned value layout/editing does not claim those behaviors.
