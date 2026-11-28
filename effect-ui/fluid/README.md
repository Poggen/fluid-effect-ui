# Fluid native Effect UI cohort

Local entry points: `./button.ts`, `./switch.ts`, `./styles.css`. Requires Effect 4.1.6 and Effect UI / UI Kit snapshot `22128c656d2aa86ced33a2d28abe1e226de52bad`. Import the stylesheet into a Tailwind 4 entry; its `@source` includes the shipped source classes. Preserve the repository NOTICE when vendoring.

```ts
import { Button } from './effect-ui/fluid/button.js'
import { Switch } from './effect-ui/fluid/switch.js'

// In a component view:
Button(h, { children: ['Save'], onPress: Message.Save(), disabled: model.saving })
Switch(h, {
  key: 'notifications',
  props: { id: 'notifications', label: 'Notifications', checked: model.notifications },
  onEmit: ({ checked }) => Message.SetNotifications({ checked }),
})
```

Button is passive: `Button(h, props)` returns a native button builder. The original variants, size aliases, shapes, active/popup-held backgrounds, loading layout and disabled behavior remain. Supply `leadingIcon` / `trailingIcon` as builder content; old Foldkit `attributes`, `render`, icon functions and presentation context are deliberately absent. `popupExpanded` explicitly controls popup-held styling. An icon-only button requires `ariaLabel` or accessible children. Native Space and Enter dispatch `onPress`.

Switch owns hover, pointer capture, press and drag state in an Effect UI component. `checked` belongs to its parent; `ChangeRequested({checked})` asks the parent to accept a new value. Stable `key` preserves interaction state. Disabled controls ignore activation and leave the tab order. Native button semantics provide Space/Enter and associated label activation. Instance-scoped `AnimateThumb` acquires the original Motion engine, consumes changed arguments, and stops shape/horizontal animations and destroys resources on unmount. No application Layer is required. `reducedMotion` defaults to `user`.

Differences requiring consumer review: Switch is a native button with an associated label instead of a span ARIA control plus hidden checkbox. There is currently no form name/value/default/reset contract. External `RequestedConfigure`/`RequestedToggle` become parent props/events. `thumbTransition`, external animation callbacks, presentation providers and arbitrary child attributes are absent. The original spring is fixed at duration 0.16/bounce 0; use `reducedMotion:'always'` for deterministic no-motion scenarios. A running OS reduced-motion preference change is observed on the next render/argument update.

Coverage: Button and Switch only. This is not the complete published Fluid family. Browser parity, drag cancellation, keyboard/focus, SSR/hydration and cleanup must be exercised by the cohort integration suite before release.
