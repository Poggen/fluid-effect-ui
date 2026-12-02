# Native Effect UI registry

The active source and showcase use Effect UI. Local builds generate
`0.1.0-effect-ui-preview.52`. Earlier immutable receipts describe the source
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
patch SHA-256.

Fluid uses the [Effect adapter at 3c13229](https://github.com/Saissaken/ui/tree/3c13229d2209df5fa3895e77c4af56e9fbd95e5b)
and `@ui-sdk/core@0.1.0-beta.20` for the shared focus, selection, disclosure,
scroll, popup and gesture behaviors that preserve its existing component
contracts. The registry ships the exact adapter tarball beside `fluid.json`.
The receipt records its SHA-256 and the core package integrity. The tarball
includes its source reference and Apache license. Run
`node scripts/native/pack-ui-sdk-effect.mjs` with the pinned tools to reproduce it.

UI SDK Pagination handles manual CarouselDots choices and DataTable page steps.
The parent still accepts page and slide changes. Switch uses SDK Toggle press
behavior on its native form button and keeps the horizontal drag and thumb motion.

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
bun add @ui-sdk/core@0.1.0-beta.20 \
  http://127.0.0.1:5399/r/effect-ui/0.1.0-effect-ui-preview.52/ui-sdk-effect-3c13229.tgz
shadcn add http://127.0.0.1:5399/r/effect-ui/0.1.0-effect-ui-preview.52/fluid.json \
  http://127.0.0.1:5399/r/effect-ui/0.1.0-effect-ui-preview.52/charts.json \
  http://127.0.0.1:5399/r/effect-ui/0.1.0-effect-ui-preview.52/ramka.json --yes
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

Use `TriggerTooltip` from `@effect-ui-visuals/fluid/trigger-tooltip` or the installed
`fluid/trigger-tooltip` module for a single button or link. Give the trigger its
own accessible name and pass its builder through `tip.trigger`. With Ramka
Maximize, keep the opener outside `parts.content(dialog)` and place Restore inside
it. Use `trigger: (tip) => tip.trigger(parts.trigger(button))` for the opener and
`trigger: (tip) => tip.trigger(parts.close(button))` for Restore. Use `disabled` to
turn off the tooltip for an inactive action. The SDK popup behavior drives
`TriggerTooltip` and retains its existing public parts and `TooltipProvider`
timing. Its trigger keeps any authored accessible description.
