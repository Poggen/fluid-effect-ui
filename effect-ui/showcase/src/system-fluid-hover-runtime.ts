/* @license Adapted from Fluid Functionalism 1f716642. MIT, copyright 2026 Micka Touillaud. */
import { Component, Mount } from '@effect/ui'
import { Effect, Schema, Stream } from 'effect'
import { fluidHoverPickEvent } from '../../fluid/fluid-hover-motion'

const legs = [2000, 2000, 800, 800, 300, 300]
const period = legs.reduce((total, leg) => total + leg, 0)

function playbackPosition(elapsed: number) {
  let time = elapsed % period
  let descending = true
  for (const duration of legs) {
    if (time < duration) {
      const progress = (1 - Math.cos((Math.PI * time) / duration)) / 2
      return descending ? progress : 1 - progress
    }
    time -= duration
    descending = !descending
  }
  return 0
}

export const PlayHoverComparison = Mount.make(
  'Showcase/FluidHoverComparison',
  { args: { paused: Schema.Boolean } },
  (root: HTMLDivElement, initial, changes) =>
    Effect.gen(function* () {
      const document = root.ownerDocument
      const view = document.defaultView
      const plain = root.querySelector<HTMLElement>('[data-hover-plain]')
      const fluid = root.querySelector<HTMLElement>('[data-hover-fluid]')
      const plainCursor = plain?.querySelector<HTMLElement>('[data-hover-demo-cursor]')
      const fluidCursor = fluid?.querySelector<HTMLElement>('[data-hover-demo-cursor]')
      if (!view || !plain || !fluid || !plainCursor || !fluidCursor) return Component.noop
      const media = view.matchMedia('(prefers-reduced-motion: reduce)')
      const rows = Array.from(plain.querySelectorAll('button'))
      let paused = initial.paused
      let inView = false
      let inside = root.matches(':hover')
      let keyboard = root.matches(':focus-within')
      let elapsed = 0
      let last = 0
      let frame = 0
      let scripted = false
      let highlighted: HTMLElement | undefined

      const illuminate = (item: HTMLElement | undefined) => {
        if (highlighted === item) return
        highlighted?.removeAttribute('data-hover-script')
        item?.setAttribute('data-hover-script', '')
        highlighted = item
      }
      const draw = () => {
        const plainBounds = plain.getBoundingClientRect()
        const fluidBounds = fluid.getBoundingClientRect()
        const y = 2 + (plainBounds.height - 4) * playbackPosition(elapsed)
        const x = Math.min(120, plainBounds.width - 18)
        plainCursor.style.transform = `translate(${x}px, ${y}px)`
        fluidCursor.style.transform = `translate(${x}px, ${y}px)`
        const pointerY = plainBounds.top + y
        illuminate(
          rows.find((row) => {
            const { top, bottom } = row.getBoundingClientRect()
            return pointerY >= top && pointerY <= bottom
          }),
        )
        fluid.dispatchEvent(
          new view.PointerEvent('pointermove', {
            pointerType: 'mouse',
            clientX: fluidBounds.left + x,
            clientY: fluidBounds.top + y,
          }),
        )
      }
      const tick = (now: number) => {
        if (last !== 0) elapsed += now - last
        last = now
        draw()
        frame = view.requestAnimationFrame(tick)
      }
      const refresh = () => {
        const next = inView && !inside && !keyboard && !media.matches && !document.hidden
        if (next !== scripted) {
          scripted = next
          plainCursor.hidden = !next
          fluidCursor.hidden = !next
          if (next) draw()
          else {
            illuminate(undefined)
            if (!inside)
              fluid.dispatchEvent(new view.PointerEvent('pointerout', { pointerType: 'mouse' }))
          }
        }
        if (next && !paused) {
          if (frame === 0) frame = view.requestAnimationFrame(tick)
        } else {
          view.cancelAnimationFrame(frame)
          frame = last = 0
        }
      }
      const visibility = new view.IntersectionObserver(
        ([entry]) => {
          inView = (entry?.intersectionRatio ?? 0) >= 0.35
          refresh()
        },
        { threshold: 0.35 },
      )
      const enter = () => {
        inside = true
        refresh()
      }
      const leave = () => {
        inside = false
        refresh()
      }
      const focus = () => {
        keyboard = true
        refresh()
      }
      const blur = (event: FocusEvent) => {
        keyboard = event.relatedTarget instanceof view.Node && root.contains(event.relatedTarget)
        refresh()
      }
      yield* Effect.acquireRelease(
        Effect.sync(() => {
          visibility.observe(root)
          root.addEventListener('pointerenter', enter)
          root.addEventListener('pointerleave', leave)
          root.addEventListener('focusin', focus)
          root.addEventListener('focusout', blur)
          media.addEventListener('change', refresh)
          document.addEventListener('visibilitychange', refresh)
        }),
        () =>
          Effect.sync(() => {
            view.cancelAnimationFrame(frame)
            visibility.disconnect()
            root.removeEventListener('pointerenter', enter)
            root.removeEventListener('pointerleave', leave)
            root.removeEventListener('focusin', focus)
            root.removeEventListener('focusout', blur)
            media.removeEventListener('change', refresh)
            document.removeEventListener('visibilitychange', refresh)
          }),
      )
      yield* Stream.runForEach(changes, (next) =>
        Effect.sync(() => {
          paused = next.paused
          refresh()
        }),
      )
      return Component.noop
    }),
)

export const MeasureHoverList = Mount.make(
  'Showcase/MeasureFluidHoverList',
  {},
  (root: HTMLElement) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const view = root.ownerDocument.defaultView
        const list = root.querySelector<HTMLElement>('[data-hover-cost-list]')
        const highlight = list?.querySelector<HTMLElement>('[data-slot=fluid-hover-highlight]')
        if (!view || !list || !highlight) return () => {}
        const outputs = Array.from(root.querySelectorAll<HTMLElement>('[data-hover-metric]'))
        const budget = root.querySelector<HTMLElement>('[data-hover-budget]')
        const frameBudget = 1000 / 60
        const window: number[] = []
        let count = 0
        let longest = 0
        let writes = 0
        let frame = 0
        let last: number | undefined
        let hovering = false
        const layout = () =>
          `${highlight.style.top}|${highlight.style.left}|${highlight.style.width}|${highlight.style.height}`
        let previous = layout()

        const display = () => {
          const mean = window.length
            ? window.reduce((sum, reading) => sum + reading, 0) / window.length
            : 0
          const values = [
            String(count),
            `${mean.toFixed(3)} ms`,
            `${longest.toFixed(1)} ms`,
            String(writes),
          ]
          outputs.forEach((output, index) => {
            const value = values[index] ?? ''
            if (output.textContent !== value) output.textContent = value
          })
          const hint = `${((100 * mean) / frameBudget).toFixed(2)}% of a ${frameBudget.toFixed(1)} ms frame`
          if (budget && budget.textContent !== hint) budget.textContent = hint
        }
        const publish = (now: number) => {
          if (last !== undefined && hovering) longest = Math.max(longest, now - last)
          last = hovering ? now : undefined
          display()
          frame = hovering ? view.requestAnimationFrame(publish) : 0
        }
        const schedule = () => {
          if (!frame) frame = view.requestAnimationFrame(publish)
        }
        const observer = new view.MutationObserver(() => {
          const next = layout()
          if (next !== previous) {
            if (previous !== '|||') writes += 1
            previous = next
            schedule()
          }
        })
        const picked = (event: Event) => {
          if (!(event instanceof view.CustomEvent) || typeof event.detail !== 'number') return
          count += 1
          window.push(event.detail)
          if (window.length > 100) window.shift()
          schedule()
        }
        const enter = () => {
          hovering = true
          schedule()
        }
        const leave = () => {
          hovering = false
        }
        observer.observe(highlight, { attributes: true, attributeFilter: ['style'] })
        list.addEventListener(fluidHoverPickEvent, picked)
        list.addEventListener('pointerenter', enter)
        list.addEventListener('pointerleave', leave)
        return () => {
          view.cancelAnimationFrame(frame)
          observer.disconnect()
          list.removeEventListener(fluidHoverPickEvent, picked)
          list.removeEventListener('pointerenter', enter)
          list.removeEventListener('pointerleave', leave)
        }
      }),
      (release) => Effect.sync(release),
    ).pipe(Effect.as(Component.noop)),
)
