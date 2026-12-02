import { Component, Mount } from '@effect/ui'
import { Effect, Schema, Stream } from 'effect'

const Threshold = Schema.Union([
  Schema.Number,
  Schema.Struct({
    xStart: Schema.optional(Schema.Number),
    xEnd: Schema.optional(Schema.Number),
    yStart: Schema.optional(Schema.Number),
    yEnd: Schema.optional(Schema.Number),
  }),
])

// Core beta20 owns the distances; Fluid retains distinct, thresholded compatibility flags.
export const ObserveScrollEdges = Mount.make(
  'FluidScrollArea/EdgePresentation',
  { args: Schema.Struct({ threshold: Threshold }) },
  (viewport: HTMLElement, initial, changes) =>
    Effect.gen(function* () {
      const win = viewport.ownerDocument.defaultView
      const root = viewport.parentElement
      if (!win || !root) return Component.noop
      let threshold = initial.threshold
      let frame: number | undefined
      let previous = ''
      const distance = (edge: string) => {
        const value = Number.parseFloat(
          root.style.getPropertyValue(`--scroll-area-overflow-${edge}`),
        )
        return Number.isFinite(value) ? Math.max(0, value) : 0
      }
      const signature = () =>
        ['x-start', 'x-end', 'y-start', 'y-end']
          .map((edge) => root.style.getPropertyValue(`--scroll-area-overflow-${edge}`))
          .join('|')
      const update = () => {
        frame = undefined
        const edges = {
          xStart: distance('x-start'),
          xEnd: distance('x-end'),
          yStart: distance('y-start'),
          yEnd: distance('y-end'),
        }
        const t =
          typeof threshold === 'number'
            ? { xStart: threshold, xEnd: threshold, yStart: threshold, yEnd: threshold }
            : threshold
        const targets = [
          root,
          viewport,
          viewport.firstElementChild,
          ...Array.from(root.children).filter(
            (node) => node.getAttribute('data-slot') === 'scroll-area-scrollbar',
          ),
        ]
        for (const node of targets) {
          node?.toggleAttribute('data-has-overflow-x', edges.xStart + edges.xEnd > 0)
          node?.toggleAttribute('data-has-overflow-y', edges.yStart + edges.yEnd > 0)
          node?.toggleAttribute('data-overflow-x-start', edges.xStart > Math.max(0, t.xStart || 0))
          node?.toggleAttribute('data-overflow-x-end', edges.xEnd > Math.max(0, t.xEnd || 0))
          node?.toggleAttribute('data-overflow-y-start', edges.yStart > Math.max(0, t.yStart || 0))
          node?.toggleAttribute('data-overflow-y-end', edges.yEnd > Math.max(0, t.yEnd || 0))
        }
        const set = (name: string, value: string) => {
          if (root.style.getPropertyValue(name) !== value) root.style.setProperty(name, value)
        }
        set('--fluid-scroll-divider-start', edges.yStart > Math.max(0, t.yStart || 0) ? '1' : '0')
        set('--fluid-scroll-divider-end', edges.yEnd > Math.max(0, t.yEnd || 0) ? '1' : '0')
      }
      const schedule = () => {
        if (frame === undefined) frame = win.requestAnimationFrame(update)
      }
      const observer = new win.MutationObserver((records) => {
        const next = signature()
        if (next !== previous || records.some((record) => record.type === 'childList')) {
          previous = next
          schedule()
        }
      })
      yield* Effect.acquireRelease(
        Effect.sync(() => {
          observer.observe(root, { attributes: true, attributeFilter: ['style'], childList: true })
          previous = signature()
          schedule()
        }),
        () =>
          Effect.sync(() => {
            observer.disconnect()
            if (frame !== undefined) win.cancelAnimationFrame(frame)
          }),
      )
      yield* Stream.runForEach(changes, (args) =>
        Effect.sync(() => {
          threshold = args.threshold
          schedule()
        }),
      ).pipe(Effect.forkScoped)
      return Component.noop
    }),
)
