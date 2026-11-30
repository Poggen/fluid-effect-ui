# Native Effect UI registry

The active source and showcase use Effect UI. Local builds generate
`0.1.0-effect-ui-preview.41`. Earlier immutable receipts describe the source
and verification of their own releases.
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
shadcn add http://127.0.0.1:5399/r/effect-ui/0.1.0-effect-ui-preview.41/fluid.json \
  http://127.0.0.1:5399/r/effect-ui/0.1.0-effect-ui-preview.41/charts.json \
  http://127.0.0.1:5399/r/effect-ui/0.1.0-effect-ui-preview.41/ramka.json --yes
```

Items install under `src/vendor/effect-ui`. Import each family's styles and scan
that directory with Tailwind. Keep the exact registry cohort together; do not mix
immutable preview payloads.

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

## Icon toolbars

Pass a decorative SVG as `Select`'s `triggerIcon` to use an icon-only Fluid Button with native combobox behavior. Give it an `ariaLabel` and optionally a `triggerTooltip` that shows the current choice on hover and keyboard focus. The accessible description uses `triggerTooltip` when supplied and the selected labels otherwise. Use `RangeDatePicker` with `iconOnly: true`, `variant: 'ghost'`, and a `triggerTooltip` for a matching calendar control. With `typeable: true`, the date text field sits inside the popup.

`FilterToolbar` accepts `layout: 'table-icons'`, `size`, and `initiallyHidden` in its props. Supply `slots.beforeTrigger` or `slots.afterTrigger` to put additional controls in the same toolbar row and `slots.beforeChips` to insert content before the filter chips. Use `props.chipsClassName` to style or position the **Active filters** group independently of the trigger row's `props.className`. `FiltersRequested` still leaves acceptance with the caller. Adding a filter reveals its chip; the Filters button toggles the chip row.
