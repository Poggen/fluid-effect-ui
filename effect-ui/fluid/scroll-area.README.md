# ScrollArea

`ScrollArea(h, { key, children, ... })` keeps the public Fluid props and data slots. The pinned public `@ui-sdk/core/scroll-area` behavior and `@ui-sdk/effect/primitive` adapter own the real viewport, scroll/hover state, measurements, wheel units, track press, thumb drag, RTL and teardown. No extra div replaces the viewport: consumer viewport classes, refs and sticky descendants retain the same element boundary.

Fluid retains its 10px tracks, 4px thumbs expanding to 6px on hover, shape, clipping, axis controls, fade masks and divider presentation. Root dimensions remain the caller's responsibility. Fluid uses the SDK’s measured overflow to make the viewport a native tab stop, including when it contains links or controls. Fitting viewports stay out of the Tab order. The browser handles scrolling keys. Motion classes honor reduced motion.

`orientation`, `direction`, `ariaLabel`, `shape`, `className`, `viewportClassName`, `contentClassName`, `fade`, `dividers` and both `keepMounted*` props keep their existing purpose. Data slots remain `scroll-area`, `scroll-area-viewport`, `scroll-area-content`, `scroll-area-scrollbar` and `scroll-area-thumb`. Fades consume SDK-measured distance variables on the root, explicitly inherited by the viewport. The scoped `scroll-area-edges.ts` resource reads the SDK outputs to drive Fluid edge attributes and divider styles. It releases its observer and scheduled write on unmount.

`props.overflowEdgeThreshold` remains type-compatible and preserves numeric/per-edge thresholds on Fluid's `data-overflow-{x,y}-{start,end}` aliases and visible dividers. The SDK's distinct `data-at-{x,y}-{start,end}` flags keep its own fixed tolerance. Fluid's helper never writes the SDK attributes or distance variables. The legacy `data-has-overflow-{x,y}` aliases remain on the root, viewport, content and tracks. No consumer rewrite is required for these flags.

Scrollbar tracks are installed before the first measurement. With the default options, fitting tracks are hidden and inert. An explicit `keepMountedHorizontal` or `keepMountedVertical` keeps that track available without an interactive thumb when the axis fits.

`ScrollAreaHeadless` retains its existing UI Kit export and part API for compatibility; it has not been silently replaced with a different signature. The styled Fluid wrapper uses UI SDK.

Install closure: existing Effect/UI cohort, `@ui-sdk/core@0.1.0-beta.24`, immutable adapter `b4697b0`, `scroll-area-edges.ts`, `lib/utils.ts`, `lib/shape.ts` and the existing Fluid styles/Tailwind scan. The cohort refresh changes only the exact dependency pins; this wrapper adds no SDK patch.

Focused staged proof and same-scenario baseline comparison: `.audit/wave-scroll/results.md`. Native CSS scrolling remains native in mobile/coarse-pointer contexts; a physical touch-device gesture run remains part of the full consumer qualification.
