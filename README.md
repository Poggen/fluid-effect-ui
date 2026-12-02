# Fluid Effect UI

Native [Effect UI](https://github.com/Effect-TS/ui) components adapted from
[Fluid Functionalism](https://github.com/mickadesign/fluid-functionalism),
[Bklit / TanStack Charts](https://github.com/toomingos/bklit-tanstack-charts-migration),
and [Ramka](https://github.com/arturbien/ramka).
The showcase provides live examples, source and component contracts.
[Open the showcase](https://fluid-effect-ui.vercel.app).

Use the pinned Node and Bun tools in [mise.toml](mise.toml):

```sh
mise trust
mise install
bun install --frozen-lockfile
bun run dev
```

The native showcase opens at http://127.0.0.1:5399. `bun run build` builds all
chart engines, prerenders the showcase and writes its native source registry to
`effect-ui/showcase/dist/r/effect-ui/0.1.0-effect-ui-preview.52/`.
`bun run start` serves that production output. Vercel uses the same static build,
with clean URLs for prerendered deep links. Nothing in these commands publishes
or deploys the result.

Source lives in `effect-ui/fluid`, `effect-ui/charts` and `effect-ui/ramka`.
`effect-ui/chart-core` owns the chart geometry, renderer resources and motion
lifecycles. `effect-ui/showcase` owns the native site. The source registry builder
and browser checks live in `scripts/native`; `tests/effect-ui-consumer` is an
independent install fixture. See [architecture](ARCHITECTURE.md) and the
[native registry contract](docs/effect-ui-migration.md).

```sh
bun run check
bun run format:check
bunx --no-install playwright install chromium webkit
bun run test:showcase
bun run test:consumer
```

`check` runs strict Effect/TypeScript diagnostics, lint, native unit tests and the
default production build. Browser checks cover all 90 showcase routes in Chromium
and WebKit, interactions, appearance and Ramka routes. The consumer gate installs
all three native registry items in a fresh directory, checks the frozen lock and
SDK patch, builds and prerenders, then runs both browser engines. The aggregate
`check` job also requires Mapcn's separate install and browser gate.

The native cohort pins Effect 4.1.6 and the Effect UI / UI Kit source snapshot
22128c6. Bun applies the reviewed [UI Kit patch](effect-ui/sdk/ui-kit-22128c6-dialog-keyboard.patch).
Install the published cohort from the
[installation page](https://fluid-effect-ui.vercel.app/installation).
Existing Foldkit installs can keep using the
[Foldkit registry host](https://fluid-foldkit.vercel.app).

## Mapcn

[Mapcn for Effect UI](https://fluid-effect-ui.vercel.app/mapcn) has its own shadcn
registry for MapLibre components and map blocks. See its
[installation and composition guide](effect-ui/mapcn/README.md).

`bun run mapcn:build` builds the Mapcn showcase and registry.
`bun run test:mapcn` installs the generated registry in a fresh consumer and
verifies that build in Chromium and WebKit.

[MIT](LICENSE). Source and asset attribution remains in [NOTICE](NOTICE) and the
family notices included with each source registry item.
