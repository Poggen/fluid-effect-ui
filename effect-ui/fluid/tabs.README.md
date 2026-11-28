# Fluid Tabs — Effect UI cohort

Import `Tabs` from `./tabs.ts` and `./tabs.css` alongside Fluid's shared stylesheet.
Pinned runtime: Effect 4.1.6, `@effect/ui` and `@effect/ui-kit` at 22128c6.

```ts
Tabs(h, {
  key: 'settings',
  value: model.section,
  items: [
    { value: 'general', label: 'General', panel: h.p.children('Preferences') },
    { value: 'billing', label: 'Billing', disabled: true },
  ],
  onSelected: (value) => Message.SelectedSection({ value }),
})
```

`value` is parent controlled. Requests do not update it optimistically. Use stable
string values rather than Foldkit's positional `selectedIndex`; the consumer maps
values to domain messages. `key` owns the native child instance. No Foldkit Layer,
mount registration, runtime, or animation callback is needed. The native child
owns scoped ResizeObserver measurement, keyboard subscriptions and panel exits;
unmounting it releases these resources.

Options: `size: default|compact`, `shape: pill|rounded|sharp`, `activeLabel`,
`orientation: horizontal|vertical`, `direction: ltr|rtl`, `activateOnFocus`,
`loopFocus`, `keepMounted`, `ariaLabel`, `className`, and
`reducedMotion: user|always|never`. Items accept `icon`, `panel`, `disabled`, and
`keepMounted`. Icons are Effect UI view content; panel content also accepts text.
Both orientation and RTL behavior come from native UI kit. Native tab and panel
IDs are scoped to the instance, rather than consumer-selected `idPrefix` strings.

Advanced composition can use the pinned native `TabsHeadless` or `makeTabs`
exports directly, with native `root`, `list`, `tab`, `panel`, and `indicator`
parts. Their `Selected` event carries `{ value, activationDirection }`.

## Measured coverage and remaining gaps

`bun test effect-ui/fluid/tabs.test.ts`: controlled request/acceptance and disabled
activation through the real component tree; vertical ArrowDown, Home, End and
wrap update the roving tab stop and issue focus to the corresponding native
ref; SSR checks labels, vertical RTL markup, compact/pill classes and panel ARIA
links. The test host verifies focus-command targeting; browser focus and measured
geometry still require the showcase browser suite.

The selected pill follows native measured geometry using CSS easing, rather than
the original interruptible Motion spring. Hover uses a local item background,
rather than the original shared hover/focus moving decoration. Collapsed labels
use CSS grid transitions instead of measured Motion springs. These are explicit
motion parity gaps. `focusOnClick: false`, custom render callbacks, original
hover modes and external motion injection are not exposed by this wrapper.
Native panels use focusable `tabindex=0` while active, retain exiting panels
until animation completion, and otherwise unmount by default; Foldkit's panel
helper used `tabindex=-1`. Set `keepMounted` deliberately when panel state must
survive tab changes. Disabled tabs remain arrow-focusable, following native UI
kit's documented accessibility contract, and never activate.
