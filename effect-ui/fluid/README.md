# Fluid native Effect UI cohort

Local entry points include `./button.ts`, `./switch.ts` and `./styles.css`. Use Effect 4.2.0 and the [pinned registry setup](../../docs/effect-ui-migration.md#runtime-pins). Import the stylesheet into a Tailwind 4 entry so `@source` includes the shipped classes. Preserve the repository NOTICE when vendoring.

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

Button is passive: `Button(h, props)` returns a native button builder. The original variants, size aliases, shapes, active/popup-held backgrounds, loading layout and disabled behavior remain. Supply `leadingIcon` / `trailingIcon` as builder content; old Foldkit `attributes`, `render`, icon functions and presentation context are deliberately absent. `popupExpanded` explicitly controls popup-held styling. An icon-only button requires `ariaLabel` or accessible children. Native Space and Enter dispatch `onPress`. Use the `type` prop to opt into submit or reset behavior. `shortcut: "⌘↵"` or `shortcut: ["Ctrl", "S"]` adds display-only key caps and `aria-keyshortcuts`; the caller owns global shortcut handling. Caps are hidden from assistive technology and omitted on icon-only buttons.

Switch owns hover, pointer capture, press and drag state in an Effect UI component. `checked` belongs to its parent; `ChangeRequested({checked})` asks the parent to accept a new value. Stable `key` preserves interaction state. Disabled controls ignore activation and leave the tab order. Native button semantics provide Space/Enter and associated label activation. Instance-scoped `AnimateThumb` acquires the original Motion engine, consumes changed arguments, and stops shape/horizontal animations and destroys resources on unmount. No application Layer is required. `reducedMotion` defaults to `user`.

Differences requiring consumer review: Switch is a native button with an associated label instead of a span ARIA control plus hidden checkbox. There is currently no form name/value/default/reset contract. External `RequestedConfigure`/`RequestedToggle` become parent props/events. `thumbTransition`, external animation callbacks, presentation providers and arbitrary child attributes are absent. The original spring is fixed at duration 0.16/bounce 0; use `reducedMotion:'always'` for deterministic no-motion scenarios. A running OS reduced-motion preference change is observed on the next render/argument update.

See the [showcase](https://fluid-effect-ui.vercel.app) for the full component catalog. The [ColorPicker contract](color-picker-migration.md) covers its controlled fields and Popover wrapper.

Textarea and InputMessage restore the native textarea default on adoption. A Scene that directly owns either control can acknowledge its exported `InitializeTextareaDefault({ value })` mount before dispatching actions.

The input registry exports `Input`, `NumberInput`, and `FileInput`. NumberInput accepts a controlled string with optional `min`, `max`, and `step`. The native number element receives keyboard focus and provides arrow stepping. FileInput keeps the selected files in its native form control. Supply `name` for FormData and `onFiles` to handle a selection. Keep File capabilities at a command boundary and store metadata in the model. To compose any of these inputs with Field, pass `element: parts.control(h.input)`.

Checkbox's `externalLabel` option exposes the checkbox without an inline visible label. Pass the accessible `label` and point an outer `FieldLabel` at the checkbox's ID for a clickable choice card.

## FilterToolbar

`FilterToolbar` from `./filter-toolbar.ts` renders the same inline editable chips and native Add filter selector as DataTable. Supply unique field IDs, labels, and each field's `defaultValue`. The exported `FilterValue` and `Filters` schemas cover typed text operators, numeric ranges, date comparisons, and option selections. Option values are stable IDs. Use `searchable: true` for a searchable list, `selection: 'single'` for a single choice, and `fixedOperator: true` when the parent supplies the only supported operator. Fields are addable and options are multiple-choice by default.

```ts
import { FilterToolbar } from './effect-ui/fluid/filter-toolbar.js'

FilterToolbar(h, {
  key: 'report-filters',
  props: {
    id: 'report-filters',
    fields: [
      {
        id: 'team',
        label: 'Team',
        defaultValue: { kind: 'options', op: 'is', values: [] },
        options: [{ value: 'team-alpha', label: 'Alpha' }],
        searchable: true,
        fixedOperator: true,
      },
    ],
    filters: model.draftFilters,
  },
  onEmit: { FiltersRequested: ({ filters }) => Message.SetDraftFilters({ filters }) },
})
```

The toolbar owns menu visibility, focus, and search text. The parent accepts the proposed `filters` array by passing it back in props. Compose an Apply action alongside the toolbar when draft edits and applied filters have separate lifetimes.
