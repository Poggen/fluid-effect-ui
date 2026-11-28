# Contributor boundaries

Use the pinned tools in mise.toml and Bun. Maintain native Effect UI component
source in effect-ui/fluid, effect-ui/charts and effect-ui/ramka. The showcase lives
in effect-ui/showcase. Keep parent state ownership, scoped browser acquisition and
release, stable chart/surface identity, complete motion behavior and source notices.

The shared TypeScript chart core is in effect-ui/chart-core. Build its generated
engine assets with bun run charts:build; never edit generated *engine.js files.
The core build rejects legacy framework runtime imports. Native Effect UI mounts
own component admission, event mapping and cleanup. Do not restore the retired
application, registry families or framework compatibility APIs.

Keep the exact Effect/UI cohort and reviewed UI Kit patch in sync with the fresh
consumer. Do not add private SDK imports, React runtime, global Motion frame
pumping, backend credentials or application services to these libraries.

Run bun run check, bun run format:check, bun run test:showcase and
bun run test:consumer before handoff. The consumer gate writes a fresh receipt,
locks and browser results under .verification. Never change an immutable registry
cohort's bytes: increment the preview before changing emitted payloads. Preserve
historical receipts and their exact byte claims.

Do not commit, push, publish or deploy without explicit user instructions.
Treat other workspaces and unfamiliar changes as user-owned.
