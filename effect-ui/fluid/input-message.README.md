# InputMessage: verified native subset

Effect UI / UI Kit commit `22128c6`, Effect `4.1.6`. This cohort supplies the textarea/send composer and explicit owner boundaries. It does **not** claim complete checked Foldkit or upstream parity.

```ts
import { InputMessage } from './input-message.js'

InputMessage(h, {
  key: 'chat',
  props: {
    id: 'chat',
    value: model.draft,
    files: model.files,
    queue: model.queue,
    status: model.streaming ? 'streaming' : 'idle',
    supportsFiles: true,
    supportsQueue: true,
    supportsStop: true,
  },
  onEmit: (event) => Message.Composer({ event }),
})
```

Set `MessageFile.previewUrl` to a site-relative or HTTP(S) image URL to show an attachment tile. The caller owns the preview resource. `fileTrigger: "focus-only"` keeps the picker keyboard-reachable in a drag-and-drop layout.

Exports: `InputMessage`, `InputMessageWithActions`, `InputMessageProps`, `InputMessageEvents`, `MessageFile`, `QueuedMessage`. Composition parts are in `input-message-parts.ts`; optional capability owner is `InputMessageFiles` in `input-message-files.ts`.

## Ownership and install contract

- Parent owns `value`, `files`, `queue`, status, disabled state and live announcements. InputMessage has no private draft or response cache. `ValueChanged` proposes an edit; parent decides whether to accept it. A successful send does not clear the draft automatically.
- `Sent({text,files,queuedId:null})` is a send request, not a server acknowledgement. Text is trimmed as in the checked original. No network operation occurs inside the component.
- While streaming with queue enabled and a nonempty draft/attachments, submit emits `QueueRequested({text,files})`. Parent allocates a queue id, appends, and clears draft/files deliberately. Changing status to idle does not drain queued messages. The button offers Stop while streaming when stop is supported and queueing is unavailable. `Stopped` requests cancellation; parent owns the actual stream.
- Queue entries are stable keyed metadata. Edit/remove/move controls emit `EditQueuedRequested({id})`, `RemoveQueuedRequested({id})`, `MoveQueuedRequested({id,direction:-1|1})`. Parent applies the transaction and any focus policy.
- Native FileDrop supplies the attach button and drop target, handles type filtering, disabled state and picker lifecycle. Its events become `FilesPicked({files:File[]})` and `FilesRejected({reason:'too-many-files'|'invalid-type'})`. Browser File objects are transient capabilities; consume FilesPicked immediately in a Command or explicit resource owner. Never put File objects in serializable model/props.
- `InputMessageFiles.layer` is an optional application-scoped owner: `retain(File[])` returns serializable MessageFile metadata; `file(id)` returns `Effect<Option<File>>`; `release(ids)` removes capabilities. Closing its Layer scope clears all retained Files. Each retained file gets a unique id. Owner scope is explicit: closing the composer alone does not close an application-root owner or clear its queue. Release removed/rejected/completed entries; retain queued/in-flight entries until the host no longer needs them. Use native `HtmlFiles.readAsText/readAsBytes` inside upload Commands when interruptible reads are needed.
- Component rendering requires no custom Layer, server DOM, native mount adapter or window globals. Native FileDrop/picker services come from BrowserHost. SSR renders without browser File capability acquisition. The browser fixture shows root service wiring separately from UI props.

## Props

Required: `id`, `value`. Optional: `files`, `queue`, `status`, `disabled`, `supportsQueue`, `supportsStop`, `supportsFiles`, `accept:string[]`, `multiple`, `showQueue`, `size`, `shape`, `placeholder`, `placeholderSuggestion`, `suggestions`, `textareaLabel`, `textareaDescribedBy`, `textareaClassName`, `sendLabel`, `minRows`, `className`, `liveMessage`.

Default accept list is PNG/JPEG/PDF; multiple defaults true. `accept` is an array for native FileDrop, replacing the old comma-separated string. Unlike the original registry, this component does not impose maxFiles, fingerprint deduplication or partial-batch truncation; apply those policies before retaining/accepting FilesPicked. Native `multiple:false` rejects a multi-file batch before type filtering. File selection cancellation emits no change.

## Verified behavior

Native controlled textarea, native Send/Stop buttons and Enter submit; Shift+Enter inserts a newline, and composing Enter remains native. Empty/whitespace-only drafts cannot send without attachments. Labels/descriptions, polite live status, named attachment/queue controls and disabled actions are retained. Root, textarea, queue row, font, density, shape and send-button source classes are ported. Queue move buttons are deliberately visible and keyboard reachable. Name chips replace thumbnail tiles in this subset.

Seven native tests cover accepted versus proposed draft, send text, Shift+Enter/IME no-submit, streaming queue/stop, disabled actions, SSR labels/controls, and file owner cleanup. Production probe and measured receipts: [input-message-evidence.md](./input-message-evidence.md).

## Remaining migration gaps

- Async queue drain when streaming transitions to idle, queued-id Sent dispatch and upload/stop retries/cancellation belong to the application; the old automatic policy is not reproduced. `Sent.queuedId` is always null from the composer.
- Old history traversal remains absent. Ghost placeholder Tab acceptance and the suggestion list are now supported: plain Down/Up navigate, Enter accepts, Escape clears the highlight, typing hides the list, and the textarea retains focus via aria-activedescendant. Acceptance emits ValueChanged without sending; parent acceptance remains authoritative.
- Old click-container-to-focus/caret restore and edit-queued focus transaction are absent. Native textarea/button focus works; parent must implement programmatic focus after its queue transaction if needed.
- minRows is applied, but old measured auto-height/maxRows, scroll/selection synchronization and resize observer are absent. Long drafts use native textarea scrolling.
- Pointer drag reorder and animated layout displacement are absent. Visible keyboard-operable move buttons request the corresponding reorder.
- Attachment image/PDF thumbnails, URL creation/revocation and preview/remove tooltips are absent; plain metadata chips are rendered. Parent-scoped File capabilities are cleared; no object URLs are created by this subset.
- File/queue/suggestion region enter/exit/layout springs, send/stop glyph exit/entry, hover highlights and original measured motion are absent. Static controls include reduced-motion CSS, but this is not measured upstream motion parity.
- Browser smoke used Chromium, production build and a synthetic DataTransfer drop through the actual native FileDrop runtime. The operating-system picker, WebKit, a deployed upload endpoint, original-baseline pixel comparison and full all-pages matrix were not verified in this lane.

## Parent-owned action slots (Preview 13)

Use `InputMessageWithActions` with the same options/events as `InputMessage` and
`slots: { left, right }`. Both slots contain ordinary parent-authored Effect UI
markup; event handlers retain parent message ownership. The right slot precedes
the built-in send control. The left slot follows the optional native attachment
trigger. Slot content does not implicitly acquire a file capability or an
`openFilePicker` function; use the built-in `supportsFiles` picker for file access.
The helper sets `actionSlots:true`; leave this marker absent for a composer used
as a standalone SSR/Scene root, which has no parent slot author.

`placeholderSuggestion` is the empty draft's ghost prompt with a visible Tab hint.
Plain Tab accepts it without sending; Shift+Tab and nonempty drafts retain normal
focus traversal. `suggestions:string[]` renders an accessible listbox while the
draft is empty. Composing keyboard events never accept or submit.
These additions preserve static/reduced-motion semantics; measured upstream
suggestion height/hover spring parity remains an explicit gap.
