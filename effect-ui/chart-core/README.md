# Shared chart core

The native chart engines import this maintained TypeScript geometry, definitions,
drawing, interaction facts, DOM resources and motion directly. Component views
and scoped admission belong to native Effect UI in `../charts`.

The original source and asset notices remain in the repository `NOTICE` and the
native chart registry's `../charts/NOTICE`. Upstream styles retain their exact
bytes and source comments. `provenance/` preserves the original upstream inventory
and stylesheet receipt unchanged, including paths and hashes from that historical
layout. Those historical claims do not describe the current source layout.

The 25 retained test files protect framework-independent geometry, layout, font
admission, pointer facts, tooltip/Pie/Ring lifetimes and motion. Tests requiring
retired Blocks, views, application resources or compatibility fixtures were removed
with those owners. Run `bun run --cwd effect-ui/chart-core test` from the repository
root, or use the default `bun run check` gate.
