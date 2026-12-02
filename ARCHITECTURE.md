# Runtime and source contracts

The three native Effect UI families are editable source libraries. Their public
components use Effect 4.2.0 through its public Effect UI modules. Parent components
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
cohort records the Effect pin and integrity alongside any adapter pins. Source
layout or payload changes require a new preview. Historical acceptance receipts
remain evidence for their exact artifacts, never substitutes for a fresh install.

The independent consumer installs all three items via shadcn, verifies its frozen
lock and stock Effect package, checks types, builds/prerenders and runs Chromium/WebKit
behavior. Native unit and showcase browser gates cover component contracts,
keyboard/focus, reduced motion, retained chart/surface identity and scoped release.

## Native authoring checks

`bun run guardrails` checks Fluid, Charts, Ramka, Mapcn, the shared chart core,
and showcase composition through Oxlint. Its native rule follows
imports, local aliases, destructuring, and bound runners. It rejects re-exports
of Effect runners at their declared owner.
It checks direct browser I/O and wall-clock or random reads in inline lifecycle
callbacks, including headless `parts` and the callbacks passed to `p.part`.
`DateTime.nowUnsafe` and feature-level Effect or ManagedRuntime runners are
rejected throughout checked source. Captured browser receivers such as
`window.localStorage` retain their browser authority. Shadowed local names remain
valid.

The rule recognizes deferred Effect, Stream, and Layer callbacks as well as
Command, Query, Subscription, and Mount callbacks imported through `effect/ui`
or its public subpaths. Eager arguments still have to be pure. The rule also
recognizes the type annotations on ManagedRuntime instances. Mutable/dynamic
indirection, computed nonliteral keys, assembled lifecycle definitions, cross-file
helpers, and general type inference are outside this bounded guard.
The browser fixtures retain explicit foreign-host scopes; production
heading-font-browser.ts remains checked. Only showcase client.ts starts the app
runtime. Node prerendering and imperative chart-host clocks retain their existing
host boundaries. The retired semantic checker and its cost receipts remain in
the task audit; normal checks create no TypeScript semantic program for purity.

DataTableCellEditor acquires UTC today once through an owned Command using Effect
DateTime.now. Date editors wait for that snapshot before admitting the picker;
selected month survives, and non-date editors mount immediately. No caller clock
prop is required. The showcase preferences use typed URL search; shared playground
links use one Schema JSON-envelope codec in both directions. No browser-storage
or cross-tab feature is introduced.

Native utility lint uses Better Tailwind CSS 4.11.0 against showcase/src/styles.css,
including fluent `.class`, cn conditionals, className/suffix ClassName props and
Class/ClassName constants. `scripts/native/style-hooks.ts` derives exact names
from real CSS selectors using PostCSS and the public selector parser. CSS layers
and cascade remain unchanged. Its separate per-file semantic marker entries
retain published DOM, icon and foreign-consumer hooks. In particular,
font-heading-display is an external title-font hook with no default theme
utility; it is not treated as a valid internal utility. Near-name typos fail.
Pure dictionary lookups are resolved before class composition to avoid the
plugin treating fallback enum keys as utilities.

Production TypeScript suppressions are forbidden. Only *.test.ts and *.test-d.ts
may use ts-expect-error with at least ten descriptive characters; ts-ignore and
ts-nocheck remain forbidden. Effect compiler metadata is a separate supported
contract. Strict compilation also rejects unused locals/parameters, unreachable
code, unused labels and switch fallthrough. Additional invasive flags are not
imposed on this pinned component cohort.

The existing native CI checks real showcase build/prerender output and separately
installs and tests a fresh immutable registry consumer, requiring all jobs to
succeed. These code checks need no application credentials or deployment config.
`style-verify.ts` and `ui-purity-verify.ts` contain accepted and rejected controls;
real consumer browser checks cover date admission, selection, Escape and focus.

The pinned Oxlint 1.88.0 JS-plugin controls reproduced an internal plugin error
under default parallel workers. Guard controls, actual ownership lint and the
normal lint launcher use --threads=1 consistently. This changes worker scheduling
only; all diagnostics, assertions and --deny-warnings remain active. The failed
combined-plugin receipt is retained in the native architecture task audit.
