/* @license Adapted from Fluid Functionalism 1f716642. MIT, copyright 2026 Micka Touillaud. */
import { Mount } from '@effect/ui'
import { Effect, Queue, Schema, Stream } from 'effect'

export const SkillSide = Schema.Literals(['generic', 'skill'])
export type SkillPlaybackFrame = { side: typeof SkillSide.Type; index: number }
export const SkillPlayback = Mount.makeStream(
  'Showcase/SkillPlayback',
  { args: { kind: Schema.Literals(['tabs', 'menu']) } },
  (root: HTMLElement, { kind }) =>
    Stream.callback<SkillPlaybackFrame>((queue) =>
      Effect.gen(function* () {
        const view = root.ownerDocument.defaultView
        const cursor = root.querySelector<SVGElement>('[data-skill-cursor]')
        if (!view || !cursor) return
        const script =
          kind === 'tabs'
            ? [
                { index: 1, pick: true },
                { index: 2, pick: true },
                { index: 0, pick: true },
              ]
            : [
                { index: 3, pick: true },
                { index: 0, pick: true },
                { index: 4, pick: false },
                { index: 1, pick: true },
              ]
        const query = kind === 'tabs' ? '[role=tab]' : 'button[aria-pressed]'
        const reduced = view.matchMedia('(prefers-reduced-motion: reduce)')
        let visible = false
        let over = root.matches(':hover')
        let focused = root.matches(':focus-within')
        let running = false
        let frame = 0
        let timeout = 0
        let move: Animation | undefined
        let hovered: HTMLElement | undefined
        const stopHover = (next?: HTMLElement) => {
          if (hovered === undefined) return
          hovered.removeAttribute('data-skill-script-hover')
          hovered.dispatchEvent(
            new view.PointerEvent('pointerout', {
              bubbles: true,
              pointerType: 'mouse',
              relatedTarget: next ?? null,
            }),
          )
          hovered = undefined
        }
        const play = () => {
          const part = script[frame % script.length]
          const side = frame < script.length ? 'generic' : 'skill'
          const sideRoot = root.querySelector<HTMLElement>('[data-side="' + side + '"]')
          const target = part && sideRoot?.querySelectorAll<HTMLElement>(query)[part.index]
          if (!running || !part || !target || !sideRoot) return
          const bounds = root.getBoundingClientRect()
          const box = target.getBoundingClientRect()
          const to = `translate(${box.left - bounds.left + box.width / 2}px,${box.top - bounds.top + box.height / 2}px)`
          const from = cursor.style.transform || to
          cursor.style.visibility = 'visible'
          cursor.style.transform = to
          move?.cancel()
          move = cursor.animate([{ transform: from }, { transform: to }], {
            duration: 500,
            easing: 'ease-in-out',
          })
          timeout = view.setTimeout(() => {
            if (!running) return
            stopHover(target)
            hovered = target
            sideRoot.parentElement?.setAttribute('data-skill-active', '')
            for (const active of root.querySelectorAll('[data-skill-active]'))
              if (active !== sideRoot.parentElement) active.removeAttribute('data-skill-active')
            target.setAttribute('data-skill-script-hover', '')
            target.dispatchEvent(
              new view.PointerEvent('pointerover', {
                bubbles: true,
                pointerType: 'mouse',
                clientX: box.left + box.width / 2,
                clientY: box.top + box.height / 2,
              }),
            )
            if (part.pick) Queue.offerUnsafe(queue, { side, index: part.index })
            frame = (frame + 1) % (script.length * 2)
            timeout = view.setTimeout(play, kind === 'tabs' ? 700 : 600)
          }, 500)
        }
        const stop = () => {
          view.clearTimeout(timeout)
          move?.cancel()
          cursor.style.visibility = 'hidden'
          stopHover(root.querySelector<HTMLElement>('button:hover') ?? undefined)
          for (const active of root.querySelectorAll('[data-skill-active]'))
            active.removeAttribute('data-skill-active')
        }
        const refresh = () => {
          const next =
            visible && !over && !focused && !reduced.matches && !root.ownerDocument.hidden
          if (next === running) return
          running = next
          if (running) timeout = view.setTimeout(play, 400)
          else stop()
        }
        const observer = new view.IntersectionObserver(
          ([entry]) => {
            visible = entry !== undefined && entry.intersectionRatio >= 0.35
            refresh()
          },
          { threshold: 0.35 },
        )
        const enter = () => {
          over = true
          refresh()
        }
        const leave = () => {
          over = false
          refresh()
        }
        const focus = () => {
          focused = true
          refresh()
        }
        const blur = (event: FocusEvent) => {
          focused = event.relatedTarget instanceof view.Node && root.contains(event.relatedTarget)
          refresh()
        }
        yield* Effect.acquireRelease(
          Effect.sync(() => {
            observer.observe(root)
            root.addEventListener('pointerenter', enter)
            root.addEventListener('pointerleave', leave)
            root.addEventListener('focusin', focus)
            root.addEventListener('focusout', blur)
            root.ownerDocument.addEventListener('visibilitychange', refresh)
            reduced.addEventListener('change', refresh)
          }),
          () =>
            Effect.sync(() => {
              running = false
              stop()
              observer.disconnect()
              root.removeEventListener('pointerenter', enter)
              root.removeEventListener('pointerleave', leave)
              root.removeEventListener('focusin', focus)
              root.removeEventListener('focusout', blur)
              root.ownerDocument.removeEventListener('visibilitychange', refresh)
              reduced.removeEventListener('change', refresh)
            }),
        )
      }),
    ),
)
