# Runtime and source contracts

The three native Effect UI families are editable source libraries. Their public
components use the pinned Effect UI snapshot and Effect 4.1.6. Parent components
own domain state and map typed child events. Children do not mutate parent models.
Browser resources are acquired by scoped mounts and released when those owners
leave the tree. Stable keys, chart IDs and DOM hosts retain renderer, focus and
Ramka maximization identity across prop updates.

`effect-ui/chart-core` owns shared chart TypeScript: geometry, definitions, drawing,
interaction facts, DOM resources and animation lifecycles. Native chart engine
entrypoints import those modules directly. `scripts/native/charts.ts` bundles the
15 engines with a resolver that rejects legacy framework imports. It performs no
source substitutions or emitted JavaScript rewrites. Host contracts contain data,
configuration and observations; native Effect UI owns view construction. Required
source notices, upstream styles and licenses travel with the core.

`effect-ui/showcase` is the default app. Vite builds browser assets and a temporary
server-rendering bundle; prerendering writes HTML for all routes. The output is
static and Vercel serves extension-free paths through clean URLs. The native
source registry is generated into the same output directory after the site build.
No legacy SSR runtime, registry archive restoration or compatibility endpoint is
part of the build or deployment graph.

`effect-ui/ramka/examples/upstream` retains the media, model/orbit implementation
and asset attribution needed by native examples. The native gallery and showcase
import these owners directly. Shared world data and typography CSS live beside
the showcase source.

Registry generation follows each family's local import closure, includes exact
external dependencies and isolates different Motion versions. Every immutable
cohort records SDK snapshot/integrity and the reviewed UI Kit patch hash. Source
layout or payload changes require a new preview. Historical acceptance receipts
remain evidence for their exact artifacts, never substitutes for a fresh install.

The independent consumer installs all three items via shadcn, verifies its frozen
lock and SDK patch, checks types, builds/prerenders and runs Chromium/WebKit
behavior. Native unit and showcase browser gates cover component contracts,
keyboard/focus, reduced motion, retained chart/surface identity and scoped release.
