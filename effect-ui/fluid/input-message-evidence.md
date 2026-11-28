# InputMessage production evidence

Local cohort only; no publication, no changes to checked original registry or serving showcase.

## Checks

- `bun test effect-ui/fluid/input-message.test.ts`: 4 passed, 0 failed; 11 assertions.
- `bunx --no-install tsrs --noEmit -p effect-ui/fluid/tsconfig.json`: passed.
- `bunx --no-install effect-tsrs diagnostics --project effect-ui/fluid/tsconfig.json --strict --type-check`: 138 files; 0 Effect errors, 0 warnings, 0 TypeScript diagnostics. 520 preview/API suggestions across the shared Fluid cohort.
- `bunx --no-install vite build --config effect-ui/fluid/input-message-browser-vite.config.ts`: 469 modules, 1.33s. HTML0.33kB; CSS414.21kB (gzip56.43kB); JS257.87kB (gzip86.85kB). Fixture scans shared style/token inputs; sizes are probe build receipts, not a component bundle budget.
- Served compiled output with `vite preview`, port5194. No dev transforms/HMR for the scenarios below.

## Browser receipts

Driver: dedicated `agent-browser --session oss-inputmessage`, Chromium157.0.8103.78.

1. Fill textarea with `Hello`; actual `Shift+Enter`; type `World`. DOM value and accepted application state both exactly `Hello\nWorld`. Actual Enter submits, app-owned send command receipt exactly `{"text":"Hello\nWorld","contents":[]}`, app clears draft; Send disabled again.
2. Toggle streaming, send `First queued` then `Second queued` with actual Enter. Two queue entries rendered, blank draft offers Stop. Activate Move up on Second queued: application queue becomes Second/First. Activate Edit Second: parent draft becomes Second queued, queue retains First queued.
3. Toggle idle. Existing queue remains (no hidden auto-drain). Fill `With file`. Dispatch synthetic browser DragEvent/DataTransfer containing actual File(`real scoped content`,note.txt,text/plain,lastModified42) through native FileDrop root. App-scoped service retains it; model only `{id:"attachment-0",name:"note.txt",type:"text/plain",size:19,lastModified:42}`. Actual Enter runs host send command, resolves File via scoped owner, reads actual content, releases capability. Receipt exactly `{"text":"With file","contents":["real scoped content"]}`.
4. Drop a synthetic actual executable File batch through native FileDrop. Host receipt `invalid-type`; no attachment accepted.
5. Disabled state: accessibility snapshot lists textarea, Attach files, Send and all existing queue controls disabled. Toggle composer out/in: application draft/queue remain as parent-owned props. No browser console errors.
6. Screenshot `/tmp/input-message-production.png` inspected: styled native composer, source rounded surface, queue row, draft textarea and send/attach controls. This is a smoke screenshot, not a baseline parity measurement.

Production fixture is reproducible via its Vite config. The browser session and preview process are stopped after verification. OS picker automation, full regression matrix and original motion/visual parity remain unclaimed; see input-message.README.md.
