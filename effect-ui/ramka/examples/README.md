# Native Photos app examples

`PhotoExamples` from `photos.ts` renders the 48-photo upstream Photos app and
its RTL variant. Pass `props: { only: 'photos-app' }` or
`{ only: 'photos-app-rtl' }` to isolate one. Import `styles.css` with Tailwind 4
PostCSS processing. Provide `photoEnvironmentLayer` at the browser host to
match upstream's `awaitImageDecode:false` policy.

The original assets and copyright notices remain under
`effect-ui/ramka/examples/upstream/assets/photos`; imports reference those
files directly. There is no second asset copy. The maintained upstream skin
is carried in `skin/`; native PhotoExamples retains the original responsive
srcsets, captions, heart overlays, 2–10-column density controls, keyed slide
preload, LTR docked scroll-linked thumbnails, RTL bottom strip and chrome
classes/icons. The browser-native dialog replaces physical Portal movement.

Run from the repository root:

```
bunx vite --config effect-ui/ramka/examples/vite.config.ts --host 127.0.0.1 --port 4201
bunx e2e run --config effect-ui/ramka/examples/e2e.config.ts --output .e2e-photos-final
bunx tsrs --noEmit -p effect-ui/ramka/examples/tsconfig.json
```

These are local preview source examples, not published routes. The showcase also includes infinite feed, routing, editorial and 3D examples.
No pixel-diff or frame-time equivalence is claimed from the browser smoke tests.

2026-11-27 verification: latest source passes all four browser cases (LTR/RTL ×
normal/reduced motion). These check the 48 original triggers, density change,
actual `dialog:modal`, direction-aware keyboard navigation, thumbnail selection
and active-trigger focus restoration. Evidence: `.e2e-photos-final/results/`.
