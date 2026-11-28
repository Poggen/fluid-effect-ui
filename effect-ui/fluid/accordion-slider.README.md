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
`size`, `shape`, `reducedMotion`, `className`; item `disabled`. Native Enter/Space
buttons and normal Tab order follow the current APG pattern. Previous optional
roving arrows, non-collapsible single mode, custom heading and arbitrary part
attributes require explicit native composition via `AccordionHeadless` and
`AccordionItem`. `onToggled` maps native `Toggled.value`; use headless composition
when the native reason (`trigger`/`find-in-page`) is needed.

Slider options include `min`, `max`, `step`, `largeStep`,
`minStepsBetweenValues`, `thumbCollisionBehavior` (default `none`), `disabled`,
`name`, `thumbLabels`, `shape`, `variant: compact|comfortable|pips`, `showValue`,
`formatValue`, `reducedMotion`, `className`. Scalar and multi-thumb values retain
native Moved/Committed shape. `onCommitted` is optional. Native input labels,
keyboard arrows, Home/End, PageUp/PageDown, pointer capture and touch dragging
come from UI kit, with its scoped mount streams. The wrapper is horizontal;
vertical composition is available via `SliderHeadless`. Pips are capped at 101
rendered marks to avoid unbounded DOM for tiny steps. Supply a positive `step`.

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
Accordion has a local selected background/CSS panel and chevron easing instead
of shared moving hover/focus tints and interruptible springs. Slider lacks hover
preview bubbles, inline numeric editing, custom appearance objects, arbitrary
step arrays, overshoot and source spring motion; pips/comfortable labels are a
simpler rendering. Checkbox Group uses native per-row controls and local selected
background rather than shared moving decoration. Consumer visual comparisons,
full pointer/range collision matrices, reduced-motion runtime measurement and
clean registry consumer verification remain with the parent migration suite.
