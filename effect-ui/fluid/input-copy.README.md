# Native InputCopy and InputGroup

Cohort: `@effect/ui` and `@effect/ui-kit` at `22128c6`; Effect `4.1.6`. InputField uses UI SDK core `0.1.0-beta.20` through the pinned Effect adapter `3c13229`.

```ts
import { InputCopy, createInputCopyLayer } from './input-copy.js'
import { InputGroup, InputField } from './input-group.js'

InputCopy(h, {
  key: 'token',
  props: { id: 'token', value: token, label: 'Access token', variant: 'icon' },
  onEmit: {
    Copied: () => Message.Copied(),
    CopyFailed: () => Message.CopyFailed(),
  },
})

InputGroup(h, {
  size: 'compact',
  children: (presentation) => [
    InputField(h, {
      ...presentation,
      id: 'name',
      value: name,
      label: 'Name',
      onUpdate: Message.Edited,
    }),
  ],
})
```

Provide `createInputCopyLayer(document, navigator)` to the browser runtime. Clipboard authority is the native `InputCopyWrite` Command.Service. SSR requires that service in its type closure but never executes clipboard commands; provide a server implementation that dies if invoked. No Tooltip provider is required. Tooltip positioning and listeners belong to the native Tooltip child. InputGroup and InputField require no services.

InputCopy owns feedback only, uses native button keyboard activation, and emits Copied after successful clipboard write or CopyFailed after both native clipboard and execCommand fallback fail. Feedback clears after two seconds. Repeated copy starts a new native switch command and ignores stale completion. Commands are owned by the native component instance and stop on unmount. Remount starts idle (`restore:false`). Fallback restores focus and text-input selection, removes its temporary textarea, and reports actual failure. Icon/button, left/right, compact/default and shape props retain the original rendering classes. `iconOnly`, `accessibleLabel`, `label` and className are explicit props.

InputGroup children can be an array or a function receiving explicit presentation props. InputField uses the native controlled Input; onUpdate proposes `{value}`, and the parent accepts/rejects it. Label/error associations stay native. UI SDK InputGroup owns press-to-focus on each input container and tracks filled, disabled and read-only state, including native fieldset inheritance. Fluid composes that public primitive with `createParts`, preserving the existing `input-container` slot. InputField still returns an element builder for caller composition. Its icon is native View content, replacing Foldkit icon callbacks. SDK resource cleanup belongs to its component lifetime; Fluid's scoped mount owns only the group hover presentation. Fluid hover uses field y containment; standard hover requires pointer containment. Disabled fields do not activate. Gap clicks do not focus adjacent fields.

## Evidence and remaining gaps

- `bun test effect-ui/fluid/input-copy.test.ts`: native SSR associations/value escaping and clipboard success/failure event contract pass.
- `bunx --no-install tsrs --noEmit -p effect-ui/fluid/tsconfig.json`: passes.
- Browser fixture `input-copy-browser.html` with agent-browser: edit Name, Tab through read-only control (disabled skipped), Enter activates copy and emits success, copy-button keeps focus; Space activates failure path, fallback removes temporary textarea and keeps focus; container mousedown focuses Name; removal/remount starts idle; no browser console errors.
- Screenshot captured at `/tmp/input-copy-group.png` during local browser run. This is a smoke receipt, not a measured Foldkit/upstream visual comparison.
- **Remaining parity gap:** original keyed glyph exit/enter spring (80ms entry/60ms exit) and check path drawing are not yet ported. Feedback glyph currently changes immediately. Do not mark InputCopy motion parity complete.
- InputGroup has no imperative RequestedRemeasure/RequestedHoverMode messages: the pointer mount reads current rectangles on each move and mode is a prop. It does not export legacy activeIndex; hover is internal DOM presentation.
