# Native ScrollArea

Pinned UI/ui-kit `22128c656d2aa86ced33a2d28abe1e226de52bad`; Effect4.1.6.

Import `ScrollArea` from `scroll-area.ts`. Call `ScrollArea(h,{key,children,...})`; no parent model, events, service or Layer is required. Stable child key scopes the native kit owner. The kit owns viewport/content measurement, scroll/hover state, scrollbar wheel, track press, pointer capture/drag and resource cleanup. This wrapper adds the checked Fluid10px tracks,4px thumbs that expand to6px on hover, shape classes, sizing/clipping hooks and optional edge presentation.

Options:

- `orientation`: vertical(default), horizontal or both. Unused axes are clipped; caller controls root width/height through `className` and parent layout. The viewport retains `size-full rounded-[inherit]` and the content's native `min-width:fit-content` behavior. Use `contentClassName` for explicit wrapping constraints where needed.
- `direction`: ltr(default) or rtl; native kit owns RTL scrolling/drag metrics. Explicit RTL horizontal fades reverse their logical start/end.
- `className`, `viewportClassName`, `contentClassName`, `shape` and `ariaLabel` are presentation hooks. Data slots remain `scroll-area`, `scroll-area-viewport`, `scroll-area-content`, `scroll-area-scrollbar`, `scroll-area-thumb`.
- `props`: pinned native ScrollAreaProps, currently `overflowEdgeThreshold`. This controls edge-state thresholds independently from fade length.
- `fade`: opt-in24px masks driven directly by native measured inline overflow variables. Both-axis mode intersects masks. No custom observer or re-render on each pixel.
- `dividers`: opt-in top/bottom border overlays driven by native vertical edge state.
- `keepMountedHorizontal`/`keepMountedVertical`: preserve native track elements when that axis has no overflow; kit hides an unmeasured thumb.

The viewport enters Tab order only with overflowing content; Arrow/Page/Home/End/Space use native browser scrolling. Scrollbars are decorative pointer controls; keyboard use goes through the viewport. No smooth scrolling is introduced. Opacity/size transitions disable under reduced motion.

CSS/install dependencies: `./lib/utils.js`, `./lib/shape.js`, `@effect/ui`, `@effect/ui-kit`. Include cohort `styles.css` tokens and Tailwind scanning of this module. No additional ScrollArea stylesheet. The production fixture imports `native-menu-browser.css` for its test host's Tailwind/theme only; do not include browser fixture files as registry component dependencies.

## Explicit contract changes

There is no Foldkit Block/Model/InitArgs, RequestedSettings, RequestedScroll or Scrolled output. Change settings by passing new render props; the native kit has no public programmatic scrolling/event-output contract in this pin. A consumer needing those operations must qualify an explicit viewport-bound owner rather than relying on a removed Block command. Arbitrary Foldkit attribute arrays and `scrollBar(axis,defaultBar)` callbacks are replaced by the typed presentation hooks; use exported `ScrollAreaHeadless` for custom native part composition. `content()` callbacks become ordinary native children. Mobile uses the same scoped kit component rather than switching to a separate touch-only rendering tree. Native content/viewport measurements are unavailable during SSR; overflow Tab state settles after mount. No full touch/WebKit/RTL parity claim is made by this Chromium receipt.

The pinned native viewport appends its own `overflow:scroll`; disabled-axis inline declarations deliberately use `!important` to retain the wrapper's orientation contract. No SDK edits are involved.

## Production browser receipt

2026-11-27: `vite build --config effect-ui/fluid/scroll-area-browser-vite.config.ts` passed. Strict exact-optional TS check passed for component+fixture. `bash effect-ui/fluid/scroll-area-browser-verify.sh` passed against the built preview:

- Vertical viewport254px vs1624px content; disabled axes compute hidden; fitting viewport excluded from Tab order.
- PageDown changes scrollTop; top divider appears after scrolling; fade mask contains native measured edge values.
- Native thumb drag moved scrollTop0→856px. Horizontal ArrowRight scrolls.
- Unmount removes all areas; remount measures and starts at scrollTop0.
- Visual smoke reviewed `/tmp/scroll-area-native.png`; original clipping, rounded outline, thumb and fade remain visible.

Reproduce: build with the command above, run `vite preview --config effect-ui/fluid/scroll-area-browser-vite.config.ts` on5426, then execute the verification script. Browser script uses the fixed probe layout for the pointer-drag coordinates.
