# Native Effect UI registry

The showcase publishes Fluid, Bklit and Ramka as Preview 58 and Mapcn as 0.2.3.
Local builds generate the same versions. Earlier verification receipts apply to
their specific releases.
The Foldkit app, source registries, SDK patch, compatibility views, migration
converter and legacy build/test/deployment routes have been retired.

## Runtime pins

Effect is pinned to 4.2.0. Remove the separate `@effect/ui` and `@effect/ui-kit`
dependencies, their override and their patch mapping. If you tested the local
4.2 preview, remove its Effect patch mapping and patch file as well. Replace imports
from `@effect/ui` with `effect/ui`, `@effect/ui/html` with `effect/ui/html`, and
`@effect/ui-kit` with `effect/ui/kit`. Keep test imports under `effect/ui/testing`
and `effect/ui/html/testing`.

Use the released kit's `div` portal builders and typed ARIA attributes. Dialog
owns background inertness and opening focus. Drop `MakeModalBackgroundInert`
imports and the corresponding Scene mount acknowledgement. Fluid InputMessage
now exposes the kit's `file-too-large` rejection reason alongside its existing reasons.

The styled Fluid Combobox keeps `props.clearOnEscape: false` on stock Effect.
Escape closes an open list first. Once the list is closed, this option retains
the selection and query and lets the enclosing dialog handle the key. The
`ComboboxHeadless` re-export follows the stock kit props.

Fluid uses the [Effect adapter at b4697b0](https://github.com/Saissaken/ui/tree/b4697b060caab0128e9aeaffafec7a74d6b2bc02)
and `@ui-sdk/core@0.1.0-beta.24` for the shared focus, selection, disclosure,
scroll, popup and gesture behaviors that preserve its existing component
contracts. The registry ships the exact adapter tarball beside `fluid.json`.
The receipt records its SHA-256 and the core package integrity. The tarball
includes its source reference and Apache license. Run
`node scripts/native/pack-ui-sdk-effect.mjs` with the pinned tools to reproduce it.

The fork tip `726d83c` requires renderer exports that landed after the published
beta.24 core. The pre-merge adapter `b4697b0` builds with beta.24 and lets composed
Toolbar and Tooltip controls keep their authored `data-slot` attributes.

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

Install the pinned dependencies and editable registry sources from your app:

```sh
cohort=https://fluid-effect-ui.vercel.app/r/effect-ui/0.1.0-effect-ui-preview.58
bun add --exact effect@4.2.0 @ui-sdk/core@0.1.0-beta.24 "$cohort/ui-sdk-effect-b4697b0-effect-4.2.0.tgz"
bunx shadcn@4.23.0 add "$cohort/fluid.json" "$cohort/charts.json" "$cohort/ramka.json" --yes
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
bun run test:mapcn
```

The consumer command creates a fresh install and frozen lock, checks types and Effect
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
