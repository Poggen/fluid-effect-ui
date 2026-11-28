# Native Effect UI registry

The active source and showcase use Effect UI. The published registry
cohort is `0.1.0-effect-ui-preview.12`. Preview 10 and Preview 11 retain their
original immutable receipts; they describe earlier source layouts and acceptance.
The Foldkit app, source registries, SDK patch, compatibility views, migration
converter and legacy build/test/deployment routes have been retired.

## Runtime pins

Effect is pinned to 4.1.6. `@effect/ui` and `@effect/ui-kit` use the upstream source
snapshot `22128c656d2aa86ced33a2d28abe1e226de52bad`. The root override pins UI Kit's
unpublished UI peer to the same archive. Bun applies the checked-in
[Dialog/keyboard patch](../effect-ui/sdk/ui-kit-22128c6-dialog-keyboard.patch).
The consumer includes this exact patch and verifies installed Dialog/Combobox
JavaScript against the workspace. Its receipt records upstream integrity and
patch SHA-256; no local SDK server is required.

## Build and install

```sh
bun install --frozen-lockfile
bun run build
bun run start
```

The static showcase and registry are in `effect-ui/showcase/dist`. Chart builds
import the maintained TypeScript core in `effect-ui/chart-core`; view construction
and lifecycle admission belong to native Effect UI. Required Ramka media/model
source and attribution are in `effect-ui/ramka/examples/upstream`.

From another project with the same SDK pins and patch:

```sh
shadcn add https://fluid-effect-ui.vercel.app/r/effect-ui/0.1.0-effect-ui-preview.12/fluid.json \
  https://fluid-effect-ui.vercel.app/r/effect-ui/0.1.0-effect-ui-preview.12/charts.json \
  https://fluid-effect-ui.vercel.app/r/effect-ui/0.1.0-effect-ui-preview.12/ramka.json --yes
```

Items install under `src/vendor/effect-ui`. Import each family's styles and scan
that directory with Tailwind. Keep the exact registry cohort together; do not mix
immutable preview payloads.

To install from a local build, use `http://127.0.0.1:5399` as the registry origin.

## Verify

```sh
bun run check
bun run format:check
bunx --no-install playwright install chromium webkit
bun run test:showcase
bun run test:consumer
```

The consumer command creates a fresh install and frozen lock, checks types and SDK
bytes, builds/prerenders and runs both browsers. It writes the item hashes, SDK
metadata, package/lock files and browser results beneath the printed
`.verification/effect-ui-consumer-*` path. Do not replace historical receipts with
current output or infer current acceptance from a previous consumer run.

The static deployment uses `vercel.json` with `cleanUrls: true` so a direct
`/charts/line` request serves its prerendered HTML. Versioned `/r/.../*.json`
registry URLs keep their file extensions. Local verification prepares output only;
publication and deployment require separate authorization.
