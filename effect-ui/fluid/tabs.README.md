# Fluid Tabs

Import `Tabs` from `./tabs.ts` and `./tabs.css` alongside Fluid's shared stylesheet.
Use the adapter and core pins in the [registry contract](../../docs/effect-ui-migration.md).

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

`value` is parent controlled. Map `onSelected` to a parent message and pass the
accepted value back. Use a stable `key` for the Tabs instance and stable string
values for the tabs. UI SDK owns the roving focus, panel lifecycle, and indicator
measurements. The Fluid styles apply the indicator spring and collapsed-label
transitions.

Options: `size: default|compact`, `shape: pill|rounded|sharp`, `activeLabel`,
`orientation: horizontal|vertical`, `direction: ltr|rtl`, `activateOnFocus`,
`loopFocus`, `keepMounted`, `ariaLabel`, `className`, and
`reducedMotion: user|always|never`. Items accept `icon`, `panel`, `disabled`, and
`keepMounted`. Icons are Effect UI view content; panel content also accepts text.
UI SDK handles orientation and RTL navigation. Tab and panel IDs are scoped to
the instance. Disabled tabs stay in arrow-key order and cannot activate.

Advanced composition can use the pinned native `TabsHeadless` or `makeTabs`
exports directly, with native `root`, `list`, `tab`, `panel`, and `indicator`
parts. Their `Selected` event carries `{ value, activationDirection }`.

## Verification

The Tabs unit test checks server-rendered roles, labels, styles, and panel links.
The browser checks cover controlled acceptance and refusal, disabled activation,
manual navigation, retained panel content, indicator motion, and hydration.

Set `keepMounted` when panel state must survive tab changes. Inactive panels are
inert. After hydration, UI SDK gives the active panel a tab stop when it lacks a
focusable child. A panel with a focusable child can receive keyboard focus through
that child.
