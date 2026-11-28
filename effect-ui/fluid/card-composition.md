# Native composition contract

See the Effect UI installation instructions for the matching runtime and UI Kit versions. Include `styles.css` and Tailwind-scan the installed files.

All composition calls are `Component(h, options)`. Children are native `View.Children`; icon slots are native `View.Content`, not Foldkit icon callbacks. Density and shape are explicit on each part; spreading the Card callback context retains these settings. No implicit presentation service or Foldkit Block/Layer is required.

## Card

`Card(h, {label, onPress, children: context => [...], image?: context => ...})`. `onPress` replaces `onClick`. The label names its overlay button/link. Native Space/Enter activation uses the button; independent actions/footer and dismiss buttons remain separate focus targets above the overlay. `selected`, `disabled`, `href`, `external`, `dismissible`, `dismissOnHover`, custom `dismissLabel`, inline/image layouts and all card parts are retained. Disabled cards remove their overlay from keyboard navigation.

`CardGroup` supports grid and row layouts with explicit `activeIndex` and `selectedIndex`. Spread its callback context into each `Card`. By default, the group moves one shared highlight between actual hover and focus targets in both axes, including between grid rows. Set `fluidHover: false` for caller-controlled highlighting. `reducedMotion` accepts `user`, `always`, or `never`. `CardMedia` uses `size` for image pixels, `density` for control density, and native `icon` content.

## Semantic Table

`Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, `TableCell`, `TableEmpty` retain native table tags, original cell/empty-state classes and row sizing. A caption can be normal `h.caption`. `TableHead` defaults to `scope="col"`. Pass density to cells/heads as well as the table. Rows take explicit `active`, `selected`, `nextSelected`, `keepRule`, `index`; these replace inherited Foldkit hover context. Sorting, scrolling/highlight observation, header tracking and DataTable are outside these semantic atoms.

## Field

`Field(h, {key, props: {invalid, described, ...}, orientation, view: parts => ...})` delegates generated ids, invalid/disabled propagation and touched/focus lifetime to native ui-kit Field. Compose `parts.label(FieldLabel(h,...))`, `parts.control(h.input)`, `parts.description(FieldDescription(h,...))`, and `parts.error(FieldError(h,...) ?? h.div)`. The parts apply generated ids after consumer styling. Field's `view` is its inner content; Fluid supplies `parts.root` automatically. For grouped controls use native `parts.group`/`parts.legend`/`parts.member`, with native Field's documented association rules. `FieldSet` remains a passive semantic fieldset; use the native Fieldset component for inherited disabled state. Errors deduplicate messages and preserve the explicit children override.

## Tooltip

`Tooltip(h, {key, props: {open, ...}, onEmit: {RequestedOpen, RequestedClose}, label, description?, shortcut?, trigger: parts => parts.trigger(h.button...).children(...)})`. Parent owns open state; ignoring a request refuses it. Give the trigger its own accessible name. Native default is a visual label; set `describesTrigger: true` only for supplementary descriptions. `TooltipProvider` is re-exported and owns group warmup/replacement; one trigger per tooltip. Native mounts own hover/focus grace, top-layer positioning, listeners and timers. Escape, activation and outside press close through requests. Visual transitions honor reduced motion and native instant-focus/dismiss/group flags. Custom Foldkit tooltip document/split-view resource services are replaced by native positioning; split-view clipping still needs consumer-level verification. TooltipProvider retains native warmup/replacement semantics; the original group morph/shared-label motion is not ported. Independent tooltips preserve the inverted foreground/background treatment, keycaps, type and spacing, with a CSS slide/fade instead of a Motion spring.

## Banner

`Banner(h, {key, props: {open, status?, contrast?, variant?, reducedMotion?}, onEmit: {DismissRequested, Exited}, described?, dismissible?, children})`. Parent owns `open`; controlled refusal leaves content visible. Set `described: true` when composing BannerDescription: native composition never inspects private child/VNode representations. Title, description, action ordering, five status tones, both contrasts, fixed/inline layout, dense padding, glyphs and live roles remain explicit. Action icon content uses the native Button contract.

The original Motion engine and spring constants run inside a native `Mount.makeStream`. Each committed banner owns its Motion values, frame callbacks, animation completion fibers and media listener. Exit retains content until completion, moves focus to its outside neighbour, collapses flex gaps, and guards stale completions when reopened. Reduced motion preserves the original short fade and skips scale/slide/collapse. The old `animate`, `createBannerMotionScope`, Foldkit layer and local/uncontrolled open contract are removed. Custom per-instance spring overrides are not currently exposed; `bannerMotion` documents this cohort's defaults. External-link BannerAction shares Button variant/background styling; loading or disabled links become disabled native Buttons.

`Confirmation(h, { key, id, state, title, description?, approveLabel?, denyLabel?, onApprove, onDeny })` composes the Banner parts for an approval prompt. Keep `state` in the parent and map the action callbacks to your own messages. The labelled group and polite live result remain present when a choice is accepted; the actions give way to the result in the same space.

## Verification

`bun test effect-ui/fluid/card-composition.test.ts` protects generated field label/description/error associations, duplicate errors, semantic table tags and empty-state sizing, independent card link/dismiss state, and native tooltip popover SSR. `bunx --no-install tsrs --noEmit -p effect-ui/fluid/tsconfig.json` checks the native install surface.

Start `bunx --no-install vite effect-ui/fluid/card-browser --host 127.0.0.1 --port 5427 --strictPort`, then run `bash effect-ui/fluid/card-browser/verify.sh`. The browser probe covers card Space/independent action/dismiss, field label focus/describedby, Tooltip keyboard focus/Escape/hover/click/unmount/remount and controlled Banner reject/accept/exit/reopen. This focused probe is not a screenshot-diff proof of all variants or the all-pages matrix.
