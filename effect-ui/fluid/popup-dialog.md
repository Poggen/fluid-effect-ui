# Local Effect UI Dialog

Import `Dialog` from `@effect-ui-visuals/fluid/dialog` and include Fluid styles in a Tailwind build that scans the installed sources. Effect 4.2's headless Dialog owns modal background inertness and focus. Scene tests can follow the native events directly.

```ts
Dialog(h, {
  key: 'settings',
  props: { open: model.settings },
  title: 'Settings',
  description: 'Your preferences',
  trigger: 'Edit settings',
  onEmit: {
    RequestedOpen: () => Message.OpenSettings(),
    RequestedClose: () => Message.CloseSettings(),
    Settled: () => undefined,
  },
  content: (dialog) => dialog.initialFocus(h.input).attr('aria-label', 'Display name'),
  footer: (dialog) => dialog.close(h.button).children('Done'),
})
```

`props` is the pinned native ui-kit `DialogProps`. `open` is authoritative. A parent can ignore either request to refuse it. `RequestedClose.reason` distinguishes trigger, close button, outside press, Escape, focus out and close watcher. `Settled.open` reports completed transitions. Callbacks map these child events to parent messages; no callback registry or Foldkit resource Layer is needed.

The content and footer receive the actual native Dialog parts, including `initialFocus`, `finalFocus`, `close` and state such as `openMethod`. They return `View.Input`, so strings, arrays and native components are accepted. The built-in trigger accepts content; omit it to use external native `DialogTrigger` with matching `props.id`/`popupId`. Set `showCloseButton: false` to omit the built-in close button.

Presentation is explicit on the call. `size` is `sm`, `lg` or `xl`; `density` is `default` or `compact`; `shape` is `rounded`, `pill` or `sharp`; `surface` is the enclosing level, raised by four and clamped to eight; `position` is `center` or `top`. `className` styles the root, `contentClassName` styles the popup, and `headerClassName` styles the title and description wrapper. The settings specimen uses `headerClassName: 'sr-only'` to keep the Dialog's accessible name and description while arranging visible headings inside the responsive layout. Sizes, surface tokens, title/body scale, 24px padding, close-button placement and corner classes follow the checked Fluid port. Built-in controls use the ported Fluid Button.

The ui-kit owns the popup instance, top-layer host, initial/return focus, modal isolation, scroll lock, focus trap, nested dismissal stack, outside/Escape requests, and scoped listener cleanup. Keep the key stable. The parent owns the open state. Default mode is modal. `props.topLayer: false` draws in the nearest positioned ancestor and is always non-modal under the pinned native contract.

Known deliberate differences from the Foldkit Dialog contract:

- Motion uses 300ms CSS opacity/scale easing from the native transition-state attributes. It is not the prior Motion spring and has no `animate`, `panelMotion` or `backdropMotion` callbacks. Native transition settlement retains closing content. `reducedMotion: 'user'` is the default; `always` disables transitions and `never` permits them under reduced-motion preference.
- No implicit Presentation context, callback IDs, portal container IDs, panel/backdrop render overrides, dynamic title render callback or sidebar composition. Pass presentation explicitly and use native ui-kit parts for custom structures.
- `scoped` does not map mechanically to modal behavior. Migrate deliberately to `props.topLayer: false`, which the pinned kit documents as non-modal, or retain the default modal top layer.
- `title` is required and always renders an accessible heading. An omitted description adds no described-by reference.

`popup-dialog.test.ts` uses native HtmlPlay to test accepted/refused open requests and refused close requests, and SSR to verify title/description associations, autofocus and compact/sharp sizing. Real browser dismissal/focus evidence is recorded with the cohort showcase checks, not inferred from HtmlPlay.
