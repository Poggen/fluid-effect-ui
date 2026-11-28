# Native Sidebar / NavMenu

UI/ui-kit pin `22128c656d2aa86ced33a2d28abe1e226de52bad`, Effect4.1.6. No application Layer. Source reference: checked OSS base `dbb577cd43f4bf5771e309bed2ab5a0777485748`; protected Agent Stats shell/report-panel at `d8499024e1c56814d8a061652a6351d7a5ed6d99` was read only.

## Agent Stats owned shell

Import `SidebarShell`, `SidebarTrigger`, `SidebarInsetTopbar`, header/content/footer parts from `sidebar.ts`.

```ts
SidebarShell(h, {
  key: 'report-shell',
  props: {
    id: 'agent-stats-sidebar',
    variant: 'inset',
    peek: 'hover',
    defaultOpen: true,
    width: 256,
  },
  content: ({ occurrence }) => [/* header, bounded SidebarContent, footer */],
  inset: (parts) => [
    SidebarInsetTopbar(h, {
      trigger: SidebarTrigger(h, { parts }),
      children: [/* title and filters */],
      className: 'h-auto min-h-12 flex-wrap gap-x-4 gap-y-2 px-4 py-2',
    }),
    ,/* report main content */
  ],
})
```

`SidebarShellOptions` retains native child key/props composition. `props` are serializable: required `id`; optional `defaultOpen`, numeric initial `width`, `side`, `variant`, `peek`, `persist`, `shortcut`, `mobileBreakpoint`, `reducedMotion`. Defaults match the checked shell:256px (resolved16rem), left, sidebar, no peek, persistence enabled, `[` (`]` on right), breakpoint768. Set `peek:'hover',variant:'inset'` for Agent Stats. Below the breakpoint, the desktop rail takes no space in the server HTML and the inset keeps its normal margins. The same viewport boundary controls the live modal sheet. For document scrolling, use `h-auto min-h-screen overflow-visible` and bound any sticky desktop panel to the viewport with the shell's public classes.

The native owner handles desktop open state, separate mobile open state, pointer/focus peek, resize pointer capture, collapse slop, shortcut and cookie state. Consumers render content; they do not implement the shell state machine or its browser resources. Optional `mobileContent` receives the same `{occurrence,open,peeking,ownerId}` contract; by default `content` renders separately for mobile. Use occurrence-specific child keys/state where account/search children need distinct instances, as in the original desktop/mobile panel owners. Header/footer remain fixed; `SidebarContent` is independently scrollable. The separately published native ScrollArea can also be composed there.

`inset(parts)` receives typed native `trigger(builder)` and shell flags (`open,mobile,mobileOpen,peeking,resizing,width,side,variant,ownerId,shortcut`). `SidebarTrigger` supplies the checked ghost/icon presentation, side-appropriate panel glyph and peek opacity behavior. `SidebarInsetTopbar` preserves the checked default `h-12 gap-2 px-1.5` with caller class override. Set the Tooltip `trigger` to `(tooltip) => tooltip.trigger(SidebarTrigger(h, { parts }))` to decorate the same button with both parts. Set `props.describesTrigger: true` when the tooltip adds an accessible description. `SidebarOwner` is exported for other typed native part compositions.

The scoped owner installs media/shortcut/focus/peek/pointer listeners and releases them, pointer capture, MutationObserver and timers on unmount. Shortcut routing selects the nearest owning shell rather than broadcasting to every instance, ignores editable inputs and modifier chords. Hover peek delays remain150ms/250ms. Rail sizing preserves min160/max360px,4px drag threshold and104px collapse threshold. Drag-flip generation holds expire after the source220ms fallback; normal direct manipulation stays immediate. Width open uses slow spring(.24s,.12bounce), close.16s, peek spring.16s/exit.12s, drag-flip moderate spring.16s/exit.12s. Reduced motion resolves these to0. Cookie `sidebar_state` uses the checked path `/` and7-day age; client mount reads it. SSR defaults come from `defaultOpen`; pass the server-known preference there to avoid an initial preference correction after hydration.

Mobile uses pinned native `Dialog`, including top-layer modal presentation, focus containment, Escape/outside dismissal and trigger restoration. Native Dialog in this pin uses a manual-popover portal: verify popup `data-open`/visibility, not HTMLDialogElement.open. Activating a mobile link closes the sheet while retaining ordinary navigation. The sheet slides from its pinned edge with the source 160 ms moderate spring and exits in 120 ms. The backdrop fades on the same schedule. Reduced motion skips both transitions. Mobile width is 18rem with a 32px viewport margin limit. The original hidden close-X remains the default; opt into a visible close control with `showCloseButton:true`.

## Nested menu scope

Wrap nested `SidebarSection`, `SidebarBranch` and `SidebarMenuRow` children in
`SidebarMenu(h, { children, shape?, reducedMotion?, className? })`. One scoped
owner measures the visible tree and retains its moving hover, current-route
and keyboard-focus planes across disclosure changes. `SidebarMenuRow.active`
sets the route; `disabled` removes pointer/keyboard eligibility and exposes
native disabled semantics. Actions retain their own focus rings.

ArrowUp/Left and ArrowDown/Right move through visible enabled rows in DOM
order; Home/End select the first/last row. Tab remains native. Popup-open row
actions freeze underlying hover. A changed target springs; geometry changes
of the same row follow immediately, including a collapsing sibling above it.
Unmount releases mutation/resize/media listeners and every Motion value.

The showcase rail comparison now uses the source six-phase clock, delayed
tooltip, two spring-driven cursors, peek entry/exit, pause/resume and in-view
suspension. Reduced motion holds the explanatory tooltip/peek frame with no
cursors or clock. These are illustrative panels; interactive shell resize,
peek and mobile behavior stay owned by `SidebarShell`.

## NavMenu and account footer

`NavMenu(h,{key,ariaLabel,items,current?,size?,shape?,reducedMotion?,className?})`; each item has `{value,label,href,disabled?,icon?,badge?}`. Current is the route value. Rows preserve checked32px/compact28px heights, gapless list, shape, trimmed label and hidden semibold width reservation. Icons are decorative. Badge content joins the accessible name unless the caller marks it decorative.

Native NavigationLinks owns `aria-current=page`, vertical ArrowDown/Up and native Tab/Enter behavior. Every enabled link stays in normal Tab order; this deliberately replaces Foldkit roving selection. Disabled rows lose href and Tab eligibility. Browser/router follows href; no Selected/Picked output is synthesized. Shared hover/focus and route planes measure real rows and move with scoped Motion springs; resize, route changes, reordered items and removed hovered rows remeasure. Reduced motion is immediate. This is a flat list contract; nested level scopes and multiple route indicators are not claimed.

`SidebarAccountFooter(h, options)` retains native Dropdown options (except `renderTrigger`, since the footer owns its account row) and adds optional `mark`; its presentation now matches the source32px ghost user row,18px default mark, name and chevrons. Its popup opens top/start at6px offset with the source trigger-width+10px grid. Supply name/identity content through `trigger`. Parent owns Menu open/checked/query state and maps RequestedOpen/RequestedClose/Picked/Highlighted/RequestedQuery/Settled. Native Menu owns keyboard, popup, outside dismissal and Escape return focus. The footer root acquires scoped `PreserveMenuTriggerFocus` (exported from sidebar): primary non-touch mousedown default prevention keeps WebKit from transferring focus to a tabindex ancestor after native popup focus. Keyboard and touch dispatch remain native; both listeners release with the footer. This differs explicitly from the old SidebarUserFooter Block/configure/output protocol; callers can use their native panel component as the owner, without implementing menu internals.

## Nested menus and row actions

Compose `SidebarSection` and `SidebarBranch` for controlled group and row
disclosure. Supply `open` and map `onToggled` to the same owning component
message for pointer and keyboard activation. Their native Collapsible parts own
the button/panel relationship, focus and panel measurement.

`SidebarMenuRow` accepts an icon, status dot, badge, current state and independent
row actions. The row and its action buttons stay separate focus targets. Use
`SidebarActionButton` to render a labelled control for a sibling action, or use
the Fluid Dropdown render trigger with the source-sized action button. Compose
`SidebarContent` between fixed header and footer for bounded scrolling.

## Earlier desktop API

`Sidebar(h,{key,props:{open},onEmit:{Toggled,Settled},header,children,footer,...})` remains available unchanged as a small controlled Collapsible layout. It is a separate presentation contract:40px closed toggle and immediate width; no owned full-shell behavior. Use `SidebarShell` for Agent Stats parity. Passive SidebarHeader/Content/Footer parts remain compatible. Programmatic collapsing/focus responsibility for that small API stays with its caller. Set its `collapsible: "none"` option to render a static panel with its content permanently visible and no trigger.

## Measured verification and remaining gaps

`sidebar-shell-browser-verify.sh` runs against a **production Vite build** on5427. It verifies16rem inset, shared route plane with native arrow navigation, rail256→316px, collapse/reopen during a single captured drag to254px, hover/outside and focus/Tab/Escape peeking, shortcut, cookie reload,390px modal focus wrap from the account footer to the first route and Escape restoration, mobile route-close, and reduced-motion immediate layout. Visual smoke reviewed desktop and390x844 mobile. `sidebar-shell-server.test.ts` verifies browser-free SSR, native current route, linked external toggle and report content;1 test/6 assertions pass. Targeted strict exact-optional TypeScript passes. The earlier `sidebar-browser-verify.sh` covers controlled desktop and account-menu behavior.

Reproduce the SSR fixture with `bun effect-ui/fluid/sidebar-shell-responsive-render.ts`, then build and preview with `effect-ui/fluid/sidebar-shell-browser-vite.config.ts`. Run `node effect-ui/fluid/sidebar-shell-responsive-test.mjs http://127.0.0.1:5427/sidebar-shell-responsive.html` for blocked JavaScript and hydration at the default and a custom breakpoint. Run `bash effect-ui/fluid/sidebar-shell-browser-verify.sh` for the fixed-height pointer and keyboard cases. Run `bun test effect-ui/fluid/sidebar-shell-server.test.ts` for server markup.

Remaining blockers to claiming the entire original published family: exact baseline screenshot/frame-time comparison; tooltip rail/topbar recipes; settings/preferences and workspace-switcher recipes beyond the showcase; the previous open/configure command protocol; configurable mobile width and rail visibility; and controlled full-shell open updates. Numeric width is deliberate; arbitrary CSS width strings are not accepted. The account footer contract above remains explicit. The production mobile fixture verifies left and right entry and exit, backdrop timing, reduced motion, Tab wrap, Escape focus restoration and route selection in Chromium and WebKit. The checked desktop inset fixture covers the Agent Stats rail and peek scenario. Floating panel and touch-device parity remain outside this verification.

Dependencies: sidebar.ts→sidebar-shell/owner/state/observer/motion plus existing native Dropdown/Button/lib modules; nav-menu.ts→nav-menu-motion plus lib shape/size/utils. Runtime dependency `motion-dom@14.8.0` must be present in the install cohort (same version as the checked Fluid source). Shared styles.css tokens and Tailwind scanning are required; account menus also retain existing native-menu.css. No new Sidebar/NavMenu CSS file or SDK patch. Browser fixture CSS is test-host-only and not a registry install dependency.
