# Native Effect UI choices (local cohort)

Pins: `@effect/ui` / `@effect/ui-kit` commit
`22128c656d2aa86ced33a2d28abe1e226de52bad`, Effect `4.1.6`.

`checkbox.ts` and `radio-group.ts` have no Foldkit imports. These components use
Effect UI's native HTML vocabulary instead of the pinned kit's button/proxy-input
implementation: actual checkbox/radio inputs retain browser form association,
constraint validation and successful-control semantics. This is a deliberate
consumer contract change, not a drop-in replacement for Foldkit Blocks.

```ts
Checkbox(h, {
  key: 'terms',
  props: { id: 'terms', label: 'Accept terms', checked, indeterminate, name: 'terms' },
  onEmit: {
    ChangeRequested: ({ checked, indeterminate }) => Message.Terms({ checked, indeterminate }),
  },
})
RadioGroup(h, {
  key: 'storage',
  props: {
    id: 'storage',
    label: 'Storage',
    name: 'storage',
    value,
    items: [
      { value: 'ssd', label: 'SSD' },
      { value: 'hdd', label: 'HDD' },
    ],
  },
  onEmit: { ChangeRequested: ({ value }) => Message.Storage({ value }) },
})
```

The parent owns checked/mixed/selection. A toggle emits `ChangeRequested` with
`indeterminate: false`; rejecting it retains mixed DOM state, not only ARIA.
Radio selection emits `{ value: string | null }` (null is possible on reset).
Disabled/read-only interactions emit nothing. Disabled controls are omitted from
FormData; an unchecked checkbox is omitted; values default to `on` for Checkbox.
`required` performs actual browser constraint validation. `form` associates the
control with an external form, including reset observation. Labels are required;
`describedBy` and `invalid` carry description/validation state.

A reset requests mount-time defaults, including mixed state. Accepting it requires
updating parent props. A later form listener can cancel the reset. The native
reset listener waits until the next task to inspect final cancellation state;
microtasks can run between native event listeners. Listeners and pending tasks
are removed on scope disposal. Remount with a new key when changing form ownership
or intentionally replacing reset defaults. Keep radio item values unique and use
a name unique within the form. Parent code must reconcile a value when removing
its selected item.

Size (`default`/`compact`) and shape (`pill`/`rounded`/`sharp`) use the original
Fluid glyph dimensions, row spacing, font-weight reservation and source classes.
Checkbox marks draw in 80ms and erase in 40ms; radio dots scale/fade in 80ms.
`reducedMotion: 'always'` disables glyph transitions; `user` follows the media
preference; `never` permits glyph motion. These CSS motions need no JS resources.

CheckboxGroup keeps native inputs and merges the background of adjacent checked
options. Arrow keys move focus and wrap, Home and End jump to the first or last
available option, and Space or Enter toggles the focused option.

## Verified

- `bunx --no-install tsrs --noEmit -p effect-ui/fluid/tsconfig.json`: pass.
- `bun test effect-ui/fluid/checkbox.test.ts effect-ui/fluid/radio-group.test.ts`:
  8 pass, 14 assertions (controlled requests, guard behavior, SSR semantics).
- Real Chromium via agent-browser: mixed toggle rejection restores DOM mixed
  state; Space accepts/clears mixed; required blocks unchecked; arrows select and
  skip disabled items; FormData contains exactly terms=yes and storage=hdd;
  reset restores original mixed/selection; a later canceling reset listener
  suppresses reset; read-only Space leaves checkbox unchanged.
- Canceled reset browser case failed before replacing the microtask with a scoped
  next-task callback; passed afterward.
- Screenshot visually inspected: `checkbox-radio-native.png` in the migration's
  external audit directory. No pixel-parity claim from this single fixture.

Reproduce the browser check:

```sh
cd effect-ui/fluid/checkbox-browser
bunx --no-install vite --host 127.0.0.1 --port 5417 --strictPort
# From repository root, in another command session:
bash effect-ui/fluid/checkbox-browser/verify.sh
```

## Remaining parity gaps

RadioGroup is provisional: native arrow navigation selects while moving focus;
the Foldkit port moved focus without selecting. Space and Enter select; Tab and
disabled skipping are browser-owned. A read-only group blocks arrow selection.
The shared animated hover/selection pill, nearest-row gap clicks and moving focus
ring are not ported; selected/hover backgrounds and focus rings are per-row CSS.
The dot uses a short CSS transition rather than the source spring. Checkbox
uses source glyph paths but retains the same node when switching dash/check
instead of a generation-aware exit/entry pair. It now renders its visible label;
wrap or style it deliberately when migrating layouts that supplied external text.

No cross-browser/WebKit, upstream pixel comparison, live default-form reassignment,
form-associated shadow DOM or dynamic selected-item removal parity is claimed by
this slice. Package exports, registry admission and showcase routes are owned by
the coordinating task and were not edited here.
