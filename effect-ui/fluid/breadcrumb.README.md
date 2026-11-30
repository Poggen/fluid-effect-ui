# Fluid Breadcrumb — Effect UI cohort

`Breadcrumb` is a native Effect UI component. Import it from `./breadcrumb.ts`;
use the shared Fluid stylesheet. Pins: Effect 4.1.6 and UI 22128c6.

```ts
Breadcrumb(h, {
  key: 'location',
  props: {
    id: 'location',
    expanded: model.expanded,
    collapse: 'overflow',
    items: [
      { id: 'home-step', label: 'Home', href: '/' },
      { id: 'current-step', label: 'Current page' },
    ],
  },
  onEmit: {
    ExpandedChanged: ({ expanded }) => Message.Expanded({ expanded }),
    LayoutChanged: () => undefined,
    NavigateRequested: ({ id }) => Message.Navigate({ id }),
  },
})
```

The parent controls `expanded`; `ExpandedChanged` is a request. This differs from
Foldkit's internally owned expansion plus `RequestedExpanded` input. Prop changes
replace `RequestedCount`/`RequestedCollapse`; the count comes from `items`.
`LayoutChanged` reports measured hidden count changes. `NavigateRequested` includes
the activated item's stable `id`. An `href` retains normal browser navigation;
consume the event only when another application action is needed. The last item
is always the noninteractive `aria-current=page` crumb. Item IDs must be unique
in the document. Options include `collapse: never|overflow|always`,
`size: default|compact`, `shape: pill|rounded|sharp`, `ariaLabel`, and `className`.

Overflow follows the original rule: preserve the root and at least the final two
steps, hide middle steps starting at index 1, and replace them with a labelled
ellipsis button. Measurement renders an invisible, inert ordered list using the
same crumb renderer's classes and separators, without duplicate IDs, links,
buttons, roles or focus targets. It keeps complete label widths available after
collapse, allowing the trail to expand when space returns. A committed nav owns
its ResizeObserver and MutationObserver; scope interruption disconnects both.
SSR handles `always` deterministically and starts `overflow` uncollapsed until
browser measurement. The invisible geometry mirror is clipped in its own wrapper
so its full measurement width cannot widen the document. Expanded trails retain
all steps in a horizontal scroller on narrow viewports.

`BreadcrumbTrail` wraps compound trails in a labelled `nav` with shared hover
motion. Parts `BreadcrumbList`, `BreadcrumbItem`, `BreadcrumbLink`, `BreadcrumbButton`,
`BreadcrumbPage`, and `BreadcrumbEllipsis` accept the consumer's `h` and props.
Crumb parts accept `label`, `children`, `separator`, `truncated`, `onPress`,
`href`, `disabled`, `open`, density and shape, and return chainable builders.
This is the extension point for a separately owned native menu or tooltip.
Each part returns its actual native element type; `BreadcrumbButton` composes
with public `Dropdown.renderTrigger`, including the native menu trigger
attributes and focus behavior. Keep expansion and menu selection in the caller.
The showcase contains icon, hover/click menu, custom-separator and native-link
compositions using these public parts.

## Verification and gaps

`bun test effect-ui/fluid/breadcrumb.test.ts` checks controlled expansion, the
root/final-two collapse policy, navigation events, current-page semantics,
reported overflow/truncation changes, native title fallback, and SSR with hidden
noninteractive measurement. These tests inject measurement reports at the mount
boundary; they do not establish real-browser width thresholds or observer cleanup.
Those require the showcase browser suite.

Truncated labels use a native `title` tooltip. Original floating-tooltip callbacks,
dropdown nesting and custom icon-provider wiring are not ported by this
convenience component. There is no
claim of visual/interaction parity for those features. Passive parts permit
application composition, but the caller owns any additional menu/tooltip state,
focus, events and resources. The `BreadcrumbMeasurement` export exists for the
component's geometry mirror, not as a navigation control.
