/* @license Derived from Fluid Functionalism 200b4534. MIT. See NOTICE. */
import { Component, Mount } from '@effect/ui'
import { Effect, Schema, Stream } from 'effect'
import { animateSingleValue, motionValue, type MotionNodeOptions } from 'motion-dom'
const Args = Schema.Struct({
  current: Schema.NullOr(Schema.String),
  layout: Schema.String,
  reducedMotion: Schema.Literals(['user', 'always', 'never']),
})
/** One moving hover plane and one moving route plane per list; native link semantics stay intact. */
export const ObserveNavMotion = Mount.make(
  'FluidNavMenu/SharedIndicators',
  { args: Args },
  (list: HTMLUListElement, initial, changes) =>
    Effect.gen(function* () {
      const doc = list.ownerDocument,
        win = doc.defaultView
      if (!win) return Component.noop
      let current = initial
      const reduced = () =>
        current.reducedMotion === 'always' ||
        (current.reducedMotion === 'user' &&
          win.matchMedia('(prefers-reduced-motion: reduce)').matches)
      const plane = (name: string) => {
        const node = list.querySelector<HTMLElement>(`[data-nav-${name}]`),
          y = motionValue(0),
          height = motionValue(0)
        let ay: ReturnType<typeof animateSingleValue>,
          ah: ReturnType<typeof animateSingleValue>,
          ready = false
        let previousRect: { top: number; height: number } | undefined
        const oy = y.on('change', (v) => {
            if (node) node.style.transform = `translate3d(0,${v}px,0)`
          }),
          oh = height.on('change', (v) => {
            if (node) node.style.height = `${v}px`
          })
        return {
          show(row: HTMLElement | null) {
            if (!node) return
            if (!row) {
              node.style.opacity = '0'
              return
            }
            const r = row.getBoundingClientRect(),
              parent = list.getBoundingClientRect(),
              top = r.top - parent.top + list.scrollTop
            if (previousRect?.top === top && previousRect.height === r.height) {
              node.style.opacity = '1'
              return
            }
            previousRect = { top, height: r.height }
            const transition: NonNullable<MotionNodeOptions['transition']> =
              reduced() || !ready ? { duration: 0 } : { type: 'spring', duration: 0.16, bounce: 0 }
            ay?.stop()
            ah?.stop()
            ay = animateSingleValue(y, top, transition)
            ah = animateSingleValue(height, r.height, transition)
            node.style.opacity = '1'
            ready = true
          },
          dispose() {
            ay?.stop()
            ah?.stop()
            oy()
            oh()
            y.destroy()
            height.destroy()
          },
        }
      }
      const hover = plane('hover'),
        selected = plane('selection')
      const rows = () =>
        Array.from(list.querySelectorAll<HTMLElement>('[data-sidebar=menu-button]'))
      const selection = () =>
        selected.show(
          rows().find(
            (x) =>
              x.getAttribute('data-value') === current.current &&
              x.getAttribute('aria-disabled') !== 'true',
          ) ?? null,
        )
      const target = (node: EventTarget | null) =>
        node instanceof win.Element
          ? node.closest<HTMLElement>('[data-sidebar=menu-button]:not([aria-disabled=true])')
          : null
      let hovered: HTMLElement | null = null
      const pointer = (e: PointerEvent) => {
        const row = target(e.target)
        if (row && list.contains(row)) {
          hovered = row
          hover.show(row)
        }
      }
      const leave = () => {
        hovered = null
        hover.show(target(doc.activeElement))
      }
      const focus = (e: FocusEvent) => hover.show(target(e.target))
      const blur = (e: FocusEvent) => {
        if (!hovered) hover.show(target(e.relatedTarget))
      }
      const resize = new win.ResizeObserver(() => {
        selection()
        hover.show(hovered ?? target(doc.activeElement))
      })
      yield* Effect.acquireRelease(
        Effect.sync(() => {
          selection()
          resize.observe(list)
          list.addEventListener('pointermove', pointer)
          list.addEventListener('pointerleave', leave)
          list.addEventListener('focusin', focus)
          list.addEventListener('focusout', blur)
        }),
        () =>
          Effect.sync(() => {
            resize.disconnect()
            list.removeEventListener('pointermove', pointer)
            list.removeEventListener('pointerleave', leave)
            list.removeEventListener('focusin', focus)
            list.removeEventListener('focusout', blur)
            hover.dispose()
            selected.dispose()
          }),
      )
      yield* Stream.runForEach(changes, (args) =>
        Effect.sync(() => {
          current = args
          if (hovered && !list.contains(hovered)) hovered = null
          selection()
          hover.show(hovered ?? target(doc.activeElement))
        }),
      )
      return Component.noop
    }),
)
