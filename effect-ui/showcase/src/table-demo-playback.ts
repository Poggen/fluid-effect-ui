/* @license Adapted from Fluid Functionalism 1f716642. MIT, copyright 2026 Micka Touillaud. */
import { Component, Mount } from '@effect/ui'
import type { Html } from '@effect/ui/html'
import { Effect, Schema } from 'effect'

const Kind = Schema.Literals(['sorting', 'search'])
type Step = { delay: number; run: () => void }

export const PlayTableSpecimen = Mount.make(
  'Showcase/TableSpecimenPlayback',
  { args: { kind: Kind } },
  (root: HTMLElement, { kind }) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const document = root.ownerDocument
        const view = document.defaultView
        const cursor = root.querySelector<HTMLElement>('[data-table-demo-cursor]')
        if (!view || !cursor) return () => {}
        const reduced = view.matchMedia('(prefers-reduced-motion: reduce)')
        let visible = false
        let stopped = false
        let scriptFocus = false
        let trigger: HTMLElement | undefined
        let timer = 0
        let pulse: Animation | undefined
        let tallest = 0
        const pointed = (element: HTMLElement | null) => {
          if (!element) return
          const target = element.getBoundingClientRect()
          const box = root.getBoundingClientRect()
          cursor.style.transform = `translate3d(${target.left + target.width / 2 - box.left}px,${target.top + target.height / 2 - box.top}px,0)`
          cursor.hidden = false
        }
        const press = () => {
          pulse?.cancel()
          const marker = cursor.firstElementChild
          if (marker)
            pulse = marker.animate([{ scale: '1' }, { scale: '0.8' }, { scale: '1' }], {
              duration: 180,
            })
        }
        const currentMenu = () => {
          const menu = trigger?.getAttribute('aria-controls')
          return menu ? document.getElementById(menu) : null
        }
        const releaseFocus = () => {
          const active = document.activeElement
          if (!scriptFocus || !(active instanceof view.HTMLElement)) return
          const menu = currentMenu()
          if (menu?.contains(active)) {
            active.dispatchEvent(
              new view.KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }),
            )
          }
          const returned = document.activeElement
          if (
            returned instanceof view.HTMLElement &&
            (root.contains(returned) || menu?.contains(returned))
          )
            returned.blur()
          scriptFocus = false
          trigger = undefined
        }
        const header = (column: string) =>
          root.querySelector<HTMLElement>(`[data-grid-column=${column}] button[aria-haspopup=menu]`)
        const option = (index: number) =>
          currentMenu()?.querySelectorAll<HTMLElement>('[role^=menuitem]')[index] ?? null
        const sort = (column: string, index: number, hold: number): Step[] => [
          { delay: 450, run: () => pointed(header(column)) },
          {
            delay: 850,
            run: () => {
              const button = header(column)
              if (
                !button ||
                !(document.activeElement === document.body || document.activeElement === null)
              )
                return
              scriptFocus = true
              trigger = button
              press()
              button.click()
            },
          },
          { delay: 120, run: () => pointed(option(index)) },
          {
            delay: hold,
            run: () => {
              press()
              option(index)?.click()
            },
          },
          { delay: 0, run: releaseFocus },
        ]
        const field = () => root.querySelector<HTMLInputElement>('input[type=search]')
        const type = (from: string, to: string, hold: number): Step[] => {
          const text = [
            ...Array.from(
              { length: from.length },
              (_, index) => [from.slice(0, from.length - index - 1), 45] as const,
            ),
            ...Array.from(
              { length: to.length },
              (_, index) => [to.slice(0, index + 1), 80] as const,
            ),
          ]
          return text.map(([value, delay], index) => ({
            delay: index === text.length - 1 ? hold : delay,
            run: () => {
              const input = field()
              if (!input) return
              input.value = value
              input.dispatchEvent(new view.InputEvent('input', { bubbles: true }))
            },
          }))
        }
        const steps =
          kind === 'sorting'
            ? [...sort('amount', 0, 1500), ...sort('status', 0, 1500), ...sort('amount', 1, 2000)]
            : [
                { delay: 300, run: () => pointed(field()) },
                { delay: 80, run: press },
                ...type('', 'success', 1800),
                ...type('success', 'refund', 2000),
                ...type('refund', '', 1800),
              ]
        let index = 0
        const running = () => visible && !stopped && !document.hidden && !reduced.matches
        const advance = () => {
          timer = 0
          if (!running()) return
          const step = steps[index]
          if (!step) return
          index = (index + 1) % steps.length
          step.run()
          timer = view.setTimeout(advance, step.delay)
        }
        const refresh = () => {
          if (running()) {
            if (!timer) timer = view.setTimeout(advance, 350)
          } else {
            view.clearTimeout(timer)
            timer = 0
            cursor.hidden = true
            index = 0
            releaseFocus()
          }
        }
        const takeover = (event: Event) => {
          if (!event.isTrusted || (scriptFocus && event.type === 'focusin')) return
          stopped = true
          refresh()
        }
        const intersection = new view.IntersectionObserver(
          ([entry]) => {
            visible = (entry?.intersectionRatio ?? 0) >= 0.3
            refresh()
          },
          { threshold: 0.3 },
        )
        const resize = new view.ResizeObserver(() => {
          if (kind !== 'search') return
          const height = Math.ceil(root.getBoundingClientRect().height)
          if (height <= tallest) return
          tallest = height
          root.style.minHeight = `${height}px`
        })
        const resetSize = () => {
          tallest = 0
          root.style.removeProperty('min-height')
        }
        intersection.observe(root)
        resize.observe(root)
        view.addEventListener('resize', resetSize)
        document.addEventListener('visibilitychange', refresh)
        reduced.addEventListener('change', refresh)
        root.addEventListener('pointerdown', takeover, true)
        root.addEventListener('focusin', takeover)
        root.addEventListener('keydown', takeover, true)
        return () => {
          stopped = true
          refresh()
          resetSize()
          pulse?.cancel()
          intersection.disconnect()
          resize.disconnect()
          view.removeEventListener('resize', resetSize)
          document.removeEventListener('visibilitychange', refresh)
          reduced.removeEventListener('change', refresh)
          root.removeEventListener('pointerdown', takeover, true)
          root.removeEventListener('focusin', takeover)
          root.removeEventListener('keydown', takeover, true)
        }
      }),
      (release) => Effect.sync(release),
    ).pipe(Effect.as(Component.noop)),
)

export function tableDemoCursor<Msg>(h: Html.H<Msg>) {
  return h.span
    .attrs({ 'data-table-demo-cursor': '', 'aria-hidden': 'true', hidden: '' })
    .class(
      'pointer-events-none absolute -left-[3px] -top-[3px] z-[60] transition-transform duration-500 ease-in-out motion-reduce:hidden',
    )
    .children(
      h.svg.attrs({ width: '18', height: '18', viewBox: '0 0 24 24' }).children(
        h.path
          .attrs({
            d: 'm4 4 7.07 17 2.51-7.39L21 11.07z',
            'stroke-width': '1.5',
            'stroke-linejoin': 'round',
          })
          .class('fill-foreground stroke-background'),
      ),
    )
}
