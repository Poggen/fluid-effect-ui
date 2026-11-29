# Native Models and Feed examples

Local cohort: `@effect/ui` 22128c6, Effect 4.1.6. Source assets and engine are imported directly from maintained `effect-ui/ramka/examples/upstream`; no asset or Three.js engine copies.

## Embedding

```ts
import { ModelExamples } from './models.js'
import { FeedExample } from './feed.js'

// Inside an Effect UI Html component view:
ModelExamples(h, { key: 'models' })
FeedExample(h, { key: 'feed', props: {} })
```

Use the existing Ramka gallery and example skin CSS. No service Layer is required. Native child composition owns each Lightbox. Feed handles native `Changed` and `ValueChanged` events through `onEmit`; its page command and sentinel observer belong to the feed instance. `ModelScene` uses native `Mount.make` plus `Effect.acquireRelease`; the existing renderer's release callback disposes GLTF leases, GPU resources, controls, frame loops, observers and shared orbit subscriptions.

Standalone fixtures: `/models.html` and `/feed.html` when running:

```sh
bunx vite --config effect-ui/ramka/examples/vite.config.ts --host 127.0.0.1 --port 4207
```

## Receipts

- `bunx tsrs --noEmit -p effect-ui/ramka/examples/tsconfig.json`: passed, including both examples and their browser tests.
- Strict Effect diagnostics initially passed with 0 errors/warnings; latest shared run has 3 unrelated `routing.test.ts` asyncFunction diagnostics. No Models/Feed errors or warnings.
- `bunx e2e run --config effect-ui/ramka/examples/models.e2e.config.ts --output .audit/effect-ui-migration/models-e2e`: 2/2 passed, 58.82 seconds, run `01a21dbd-eafe-7fe9-8740-820cd662968b`.
- `bunx e2e run --config effect-ui/ramka/examples/feed.e2e.config.ts --output .audit/effect-ui-migration/feed-e2e`: 2/2 passed, 7.22 seconds, run `01a21dc0-e12e-7676-a1f0-b543864d754c`.
- Runner paths resolve under `effect-ui/ramka/examples/.audit/effect-ui-migration/`; each case records its trace and video.

Models checks: real remote Khronos GLTF loads; four accessible triggers; opening pauses the source tile; viewer becomes interactive; native modal; two open/close cycles; Escape restores focus; viewer canvas disappears; no model errors. Both motion preferences pass.

Additional agent-browser real mouse-orbit smoke: shared shoe store starts with 1 listener and upright `[0,1,0]`; viewer opens with 2 listeners; drag changes the up vector and spin axis; closing retains the changed spin axis `[-0.0000631361,-0.8373377822,0.5466858646]`, returns to 1 listener/1 canvas, and restores focus. This verifies original orbit synchronization and scope cleanup without a replacement engine.

Feed checks: scroll sentinel appends 12→24; opening photo 23 prefetches 24→36; ArrowRight crosses index 22→23→24; counter becomes `25 of 36`; Escape focuses photo 25 and removes the modal. Both motion preferences pass. Sentinel retains original 800px margin, loading delay remains 800ms, modal prefetch begins within the last four photos, items keep stable feed IDs and slide keys.

## Limits and deliberate differences

- Screenshot smoke was inspected for both fixtures; this is functional parity evidence, not a measured pixel comparison against upstream or Foldkit. Broader matrix/baseline comparisons remain the parent migration's responsibility.
- The unchanged Three.js engine auto-spins under reduced motion, as the maintained source does. Native gallery transitions respect reduced motion; the feed spinner additionally stops under reduced motion.
- Model triggers have explicit `Open <product name>` labels; maintained canvas-only triggers lacked an accessible name.
- Route-unmount during an in-flight page load is owned by native instance command/mount scopes; this specific cancellation path has not been browser-tested here.
- Remote models retain their original pinned jsDelivr URLs and require network access. Photos use the same local imported assets.
