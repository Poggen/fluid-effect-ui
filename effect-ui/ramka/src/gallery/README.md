# Native Effect UI Lightbox

Local preview entry: `effect-ui/ramka/src/gallery/index.ts`. Requires the cohort's
`@effect/ui` revision `22128c656d2aa86ced33a2d28abe1e226de52bad` and Effect `4.1.6`.
Import `gallery/styles.css` once. This entry does not depend on Foldkit.

```ts
Lightbox(h, {
  key: 'library',
  props: {
    id: 'library',
    items: [{ id: 'photo', alt: 'Lake', width: 1600, height: 1067 }],
    label: 'Library photos',
    carouselLabel: 'Full-size photos',
  },
  onEmit: (event) => ParentMessage.GalleryEvent({ event }),
  view: (g) =>
    g.root(h.div).children(
      g
        .trigger(0)(h.button)
        .children(h.img.attrs({ src: thumb, alt: 'Lake' })),
      g.present
        ? g.portal(h.div).children(
            g.content(h.dialog).children(
              g.close(h.button).children('Close'),
              g.stage(h.div).children(
                g.slides(h.div).children(
                  g
                    .slide(0)(h.div)
                    .key('photo')
                    .children(
                      g
                        .item(0)(h.div)
                        .children(
                          g
                            .zoom(0)(h.div)
                            .children(
                              g
                                .transform(0)(h.div)
                                .children(
                                  g
                                    .media(0)(h.div)
                                    .children(h.img.attrs({ src: full, alt: 'Lake' })),
                                ),
                            ),
                        ),
                    ),
                ),
              ),
            ),
          )
        : null,
    ),
})
```

`root`, `portal`, `content`, `backdrop`, `stage`, `slides`, controls, caption,
counter and thumbnail strip are native parts. Indexed parts are functions:
`trigger(index, id?, crossfade?, overflowItemIds?)`, `openAt(index)`, `slide(index)`, `item(index, label?)`,
`media(index)`, `zoom(index)`, `transform(index)`, `thumbnail(index, label?)`.
Call `itemVisible(index, preload?)` before creating media children. Keep stable
item keys; retain every Slide snap box even when its Item is outside preload.
Render Portal while `present || options.keepMounted`; parked parts hide
contents. `content` requires `h.dialog`, including when customizing its class.

The caller owns all rendered content and native child event mapping. The native
component owns accepted state and emits `Changed`, `OpenChanged`, `ValueChanged`,
`OpenChangeCompleted`, `ZoomChanged`, `Failed`. `onEmit` maps these to parent
messages. With `open`/`value` props supplied, requests emit before accepted
state changes; the parent must acknowledge through new props. The scoped Mount
streams those props into the reducer. Omit the controlled prop to retain local
ownership. Initial `defaultOpen`/`defaultValue` apply only at creation.

`LightboxMessage` also exposes imperative intents to descendants reading the
Lightbox owner (`shares.receives`); this does not recreate Foldkit bindings,
handles, parent Steps, or Block mounts. No Query cache is owned by the gallery.
An optional `environmentLayer(id => hostOptions)` configures morph/image decode
and browser physics; every acquired engine, observer, animation and listener is
released with the native Mount scope. `restore:false` prevents stale persisted
physical phases from reviving on route remount.

For a single viewer shared between groups, `resolveTriggerItems(itemId)` returns
the group’s ordered item definitions. Mark each trigger with its stable
`data-ramka-item-id`. A successful grouped open emits `Changed.itemId` so an
address or record owner can follow the selection without guessing its group.
An optional `revealTrigger(root, itemId)` can scroll a virtual window to a
missing close destination. Return `true` when the target is expected to mount
within the next two frames. The gallery otherwise falls back to normal close.

## Native preview differences

- Portal is a structural group in its declared owner subtree. Content uses the
  native dialog top layer. Arbitrary external DOM containers, `container` and
  `portalContainerId` are deliberately absent. The pinned Effect UI renderer
  assumes DOM parent ownership; imperative reparenting produced a verified
  `NotFoundError: removeChild` on close and was removed.
- Compose a backdrop **inside** Content, or style `dialog::backdrop`. Sibling
  backdrops outside the modal are browser-inert. Escape is a typed native
  `cancel` message; accepted visibility controls `.modal(model.open)`.
- Native Effect UI SSR renders modal dialogs closed; the gallery still carries
  its requested initial index, RTL shift, inactive-panel inertness and labels.
  Hydration/mount promotes accepted open state to the browser top layer.
- Caller render callbacks, custom tags, CSP style nodes and content fragments
  use native Html builders/parts instead of Foldkit attribute arrays.
- Exact photo transition frame parity, Safari top-layer morphing, touch-device
  gesture playback and all existing app routes remain wider-cohort validation
  work. Reusing the same physics engine is not proof of measured frame parity.

## Evidence

From `effect-ui/ramka`:

```
bun run test
# In a separate persistent command session:
bunx vite --host 127.0.0.1 --port 4199
bunx e2e run --config src/gallery/test/browser/e2e.config.ts --output .e2e-gallery-final
```

On 2026-11-27: all 117 package unit tests pass (97 gallery state/SSR/physics
regressions). Six gallery browser cases pass across normal/reduced motion:
keyboard/thumbnail navigation and focus; zoom plus route teardown/re-entry;
controlled parent acceptance through the Mount stream. Traces/video are in
`test/browser/.e2e-gallery-final/results` relative to this directory.
The browser fixture is intentionally plain, rather than a substitute for the
48-photo upstream examples in `../../examples/photos.ts`.
