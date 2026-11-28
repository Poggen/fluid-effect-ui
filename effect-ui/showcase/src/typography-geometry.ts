/* @license Adapted from Fluid Functionalism 1f716642. MIT, copyright 2026 Micka Touillaud. */
import { Component, Mount } from '@effect/ui'
import { Effect, Queue, Schema, Stream } from 'effect'

const observeGeometry = (
  root: HTMLElement,
  measure: (view: Window & typeof globalThis) => void,
) => {
  const view = root.ownerDocument.defaultView
  if (view === null) return () => {}
  let active = true
  let pending = 0
  const schedule = () => {
    if (active && !pending)
      pending = view.requestAnimationFrame(() => {
        pending = 0
        measure(view)
      })
  }
  const observer = new view.ResizeObserver(schedule)
  observer.observe(root)
  root.ownerDocument.fonts.addEventListener('loadingdone', schedule)
  void root.ownerDocument.fonts.ready.then(schedule)
  schedule()
  return () => {
    active = false
    view.cancelAnimationFrame(pending)
    observer.disconnect()
    root.ownerDocument.fonts.removeEventListener('loadingdone', schedule)
  }
}

export const PreserveHeadingFontPosition = Mount.make(
  'Showcase/HeadingFontPosition',
  { args: { font: Schema.String } },
  (row: HTMLElement, initial, changes) =>
    Effect.gen(function* () {
      const document = row.ownerDocument
      const view = document.defaultView
      if (!view) return Component.noop
      const root = document.documentElement
      let font = initial.font
      let pending: { top: number; scroll: number; changed: boolean; anchor: string } | undefined
      let frame = 0
      let timeout = 0
      const finish = () => {
        if (pending) {
          if (pending.anchor) root.style.setProperty('overflow-anchor', pending.anchor)
          else root.style.removeProperty('overflow-anchor')
        }
        pending = undefined
        view.cancelAnimationFrame(frame)
        view.clearTimeout(timeout)
        frame = 0
      }
      const settle = () => {
        frame = 0
        if (!pending?.changed) return
        if (Math.abs(view.scrollY - pending.scroll) > 1) return finish()
        const moved = row.getBoundingClientRect().top - pending.top
        if (Math.abs(moved) < 1) return
        view.scrollBy({ top: moved, behavior: 'instant' })
        pending.scroll = view.scrollY
      }
      const schedule = () => {
        if (pending?.changed && !frame) frame = view.requestAnimationFrame(settle)
      }
      const beforeChange = (event: Event) => {
        if (!(event.target instanceof view.Element) || !event.target.closest('[role=tab]')) return
        if (
          event instanceof view.KeyboardEvent &&
          !['Enter', ' ', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)
        )
          return
        finish()
        pending = {
          top: row.getBoundingClientRect().top,
          scroll: view.scrollY,
          changed: false,
          anchor: root.style.getPropertyValue('overflow-anchor'),
        }
        root.style.setProperty('overflow-anchor', 'none')
        timeout = view.setTimeout(finish, 1800)
      }
      yield* Effect.acquireRelease(
        Effect.sync(() => {
          const resize = new view.ResizeObserver(schedule)
          resize.observe(row.closest('main') ?? row)
          row.addEventListener('pointerdown', beforeChange, true)
          row.addEventListener('keydown', beforeChange, true)
          document.fonts.addEventListener('loadingdone', schedule)
          view.addEventListener('wheel', finish, { passive: true, capture: true })
          view.addEventListener('touchstart', finish, { passive: true, capture: true })
          return () => {
            finish()
            resize.disconnect()
            row.removeEventListener('pointerdown', beforeChange, true)
            row.removeEventListener('keydown', beforeChange, true)
            document.fonts.removeEventListener('loadingdone', schedule)
            view.removeEventListener('wheel', finish, true)
            view.removeEventListener('touchstart', finish, true)
          }
        }),
        (release) => Effect.sync(release),
      )
      yield* Stream.runForEach(changes, (next) =>
        Effect.sync(() => {
          if (font === next.font) return
          font = next.font
          if (pending) {
            pending.changed = true
            schedule()
          }
        }),
      )
      return Component.noop
    }),
)

export const ScaleReading = Schema.Struct({
  role: Schema.String,
  size: Schema.Finite,
  leading: Schema.Finite,
  wght: Schema.String,
  opsz: Schema.String,
})
export const ObserveScale = Mount.makeStream(
  'Showcase/TypographyScale',
  { args: { appearanceKey: Schema.String } },
  (root: HTMLElement, _, changes) =>
    Stream.callback<ReadonlyArray<typeof ScaleReading.Type>>((queue) =>
      Effect.gen(function* () {
        let previous = ''
        const measure = (view: Window & typeof globalThis) => {
          const next = [...root.querySelectorAll<HTMLElement>('[data-scale-role]')].map((el) => {
            const cs = view.getComputedStyle(el)
            return {
              role: el.dataset.scaleRole ?? '',
              size: Math.round(Number.parseFloat(cs.fontSize)),
              leading: Math.round(Number.parseFloat(cs.lineHeight)),
              wght: /["']wght["'] ([\d.]+)/.exec(cs.fontVariationSettings)?.[1] ?? cs.fontWeight,
              opsz: /["']opsz["'] ([\d.]+)/.exec(cs.fontVariationSettings)?.[1] ?? 'auto',
            }
          })
          const signature = JSON.stringify(next)
          if (signature === previous) return
          previous = signature
          Queue.offerUnsafe(queue, next)
        }
        yield* Effect.acquireRelease(
          Effect.sync(() => observeGeometry(root, measure)),
          (release) => Effect.sync(release),
        )
        const view = root.ownerDocument.defaultView
        if (view !== null) yield* Stream.runForEach(changes, () => Effect.sync(() => measure(view)))
      }),
    ),
)

export const ObserveComparison = Mount.make(
  'Showcase/TypographyComparison',
  {
    args: {
      kind: Schema.Literals(['weight', 'digits', 'trim']),
      state: Schema.Finite,
      size: Schema.String,
    },
  },
  (root: HTMLElement, initial, changes) =>
    Effect.gen(function* () {
      let props = initial
      const text = root.querySelector<HTMLElement>('[data-compare-label]')
      const baseline = root.querySelector<HTMLElement>('[data-compare-baseline]')
      const blue = root.querySelector<HTMLElement>('[data-compare-guide]')
      const final = root.querySelector<HTMLElement>('[data-compare-secondary-guide]')
      const red = root.querySelector<HTMLElement>('[data-compare-overflow]')
      const redBelow = root.querySelector<HTMLElement>('[data-compare-below]')
      const caption = root.querySelector<HTMLElement>('[data-compare-metric]')
      const sizer = root.querySelector<HTMLElement>('[data-compare-size]')
      if (!text || !blue || !red || !caption || !sizer) return Component.noop
      let measuredSize = ''
      let widths: Array<number> = []
      const measure = (view: Window & typeof globalThis, force = false) => {
        const frame = root.querySelector<HTMLElement>('[data-compare-frame]')
        if (!frame) return
        const box = frame.getBoundingClientRect()
        const label = text.getBoundingClientRect()
        const left = label.left - box.left
        const top = label.top - box.top
        if (props.kind === 'trim') {
          if (!baseline || !final || !redBelow) return
          const font = Number.parseFloat(view.getComputedStyle(text).fontSize)
          const bottom = baseline.getBoundingClientRect().bottom - box.top
          const cap = bottom - font * (1490 / 2048)
          blue.style.top = `${cap}px`
          final.style.top = `${bottom}px`
          red.style.cssText = `left:${left}px;top:${top}px;width:${label.width}px;height:${Math.max(0, cap - top)}px`
          redBelow.style.cssText = `left:${left}px;top:${bottom}px;width:${label.width}px;height:${Math.max(0, top + label.height - bottom)}px`
          caption.textContent =
            props.state === 1 && !view.CSS.supports('text-box', 'trim-both cap alphabetic')
              ? ': not in this browser yet'
              : `: ${Math.round(cap)}px above the capitals`
          return
        }
        if (force || measuredSize !== props.size || widths.length === 0) {
          if (props.kind === 'weight') {
            widths = [...sizer.children].map((el) => el.getBoundingClientRect().width)
          } else {
            const stops = []
            for (let value = 10; value <= 48; value++) {
              sizer.textContent = `Installed ${value} of 48 components`
              stops.push(sizer.getBoundingClientRect().width)
            }
            widths = stops
          }
          measuredSize = props.size
        }
        if (widths.length === 0) return
        const rest = Math.min(...widths)
        const min = props.kind === 'weight' ? (widths[0] ?? 0) : rest
        const width = widths[props.kind === 'weight' ? props.state : props.state - 10] ?? min
        const overflow = Math.max(0, width - min)
        blue.style.left = `${left + min}px`
        red.style.cssText = `left:${left + min}px;top:${top - 3}px;width:${overflow}px;height:${label.height + 6}px`
        const difference = Math.max(...widths) - rest
        caption.textContent =
          props.kind === 'weight'
            ? difference < 0.25
              ? ': same width'
              : `: ${difference.toFixed(1)}px wider`
            : difference < 0.25
              ? ': holds still'
              : `: drifts ${difference.toFixed(1)}px`
        root.dataset.typographyDrift = String(difference)
      }
      yield* Effect.acquireRelease(
        Effect.sync(() => observeGeometry(root, (view) => measure(view, true))),
        (release) => Effect.sync(release),
      )
      const view = root.ownerDocument.defaultView
      if (view !== null)
        yield* Stream.runForEach(changes, (next) =>
          Effect.sync(() => {
            props = next
            measure(view)
          }),
        )
      return Component.noop
    }),
)

function watchPlayback(
  root: HTMLElement,
  view: Window & typeof globalThis,
  changed: (playing: boolean, reduced: boolean) => void,
) {
  let visible = false
  let held = root.matches(':hover')
  let focused = root.matches(':focus-within')
  let last = ''
  const reduced = view.matchMedia('(prefers-reduced-motion: reduce)')
  const refresh = () => {
    const playing = visible && !held && !focused && !reduced.matches && !root.ownerDocument.hidden
    const next = `${playing}:${reduced.matches}`
    if (next === last) return
    last = next
    changed(playing, reduced.matches)
  }
  const observer = new view.IntersectionObserver(
    ([entry]) => {
      visible = entry !== undefined && entry.intersectionRatio >= 0.5
      refresh()
    },
    { threshold: 0.5 },
  )
  const enter = () => {
    held = true
    refresh()
  }
  const leave = () => {
    held = false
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
  observer.observe(root)
  root.addEventListener('pointerenter', enter)
  root.addEventListener('pointerleave', leave)
  root.addEventListener('focusin', focus)
  root.addEventListener('focusout', blur)
  root.ownerDocument.addEventListener('visibilitychange', refresh)
  reduced.addEventListener('change', refresh)
  refresh()
  return () => {
    observer.disconnect()
    root.removeEventListener('pointerenter', enter)
    root.removeEventListener('pointerleave', leave)
    root.removeEventListener('focusin', focus)
    root.removeEventListener('focusout', blur)
    root.ownerDocument.removeEventListener('visibilitychange', refresh)
    reduced.removeEventListener('change', refresh)
  }
}

const CountStart = 10
const CountLast = 48
const CountRest = 10
export const ObserveCount = Mount.makeStream('Showcase/TypographyCount', {}, (root: HTMLElement) =>
  Stream.callback<number>((queue) =>
    Effect.gen(function* () {
      const view = root.ownerDocument.defaultView
      if (view === null) return
      let tick = 0
      let interval = 0
      const count = () => Math.min(CountStart + tick, CountLast)
      yield* Effect.acquireRelease(
        Effect.sync(() =>
          watchPlayback(root, view, (playing, reduced) => {
            view.clearInterval(interval)
            Queue.offerUnsafe(queue, reduced ? CountLast : count())
            if (playing)
              interval = view.setInterval(() => {
                tick = (tick + 1) % (CountLast - CountStart + 1 + CountRest)
                Queue.offerUnsafe(queue, count())
              }, 120)
          }),
        ),
        (stop) =>
          Effect.sync(() => {
            stop()
            view.clearInterval(interval)
          }),
      )
    }),
  ),
)

const WeightLoop = 3_800
const WeightOn = 800
const WeightOff = 2_200

export const AnimateWeightPointer = Mount.makeStream(
  'Showcase/TypographyWeightPointer',
  {},
  (root: HTMLElement) =>
    Stream.callback<boolean>((queue) =>
      Effect.gen(function* () {
        const view = root.ownerDocument.defaultView
        if (view === null) return
        const pointers = [...root.querySelectorAll<SVGElement>('[data-typography-pointer]')]
        if (pointers.length === 0) return
        const keyframes = [
          { transform: 'translate(56px,-28px)', offset: 0, easing: 'ease-in-out' },
          { transform: 'translate(56px,24px)', offset: 600 / WeightLoop },
          { transform: 'translate(56px,24px)', offset: 2_800 / WeightLoop, easing: 'ease-in-out' },
          { transform: 'translate(56px,-28px)', offset: 3_400 / WeightLoop },
          { transform: 'translate(56px,-28px)', offset: 1 },
        ]
        const animations = pointers.map((pointer) =>
          pointer.animate(keyframes, { duration: WeightLoop, iterations: Infinity }),
        )
        let timer = 0
        const toggleAtPhase = () => {
          const playing = animations[0]?.currentTime
          const position = typeof playing === 'number' ? playing % WeightLoop : 0
          Queue.offerUnsafe(queue, position >= WeightOn && position < WeightOff)
          const boundary =
            position < WeightOn
              ? WeightOn
              : position < WeightOff
                ? WeightOff
                : WeightLoop + WeightOn
          timer = view.setTimeout(toggleAtPhase, Math.max(4, boundary - position + 1))
        }
        yield* Effect.acquireRelease(
          Effect.sync(() =>
            watchPlayback(root, view, (playing) => {
              view.clearTimeout(timer)
              for (const pointer of pointers)
                pointer.style.visibility = playing ? 'visible' : 'hidden'
              for (const animation of animations)
                if (playing) animation.play()
                else animation.pause()
              if (playing) toggleAtPhase()
            }),
          ),
          (stop) =>
            Effect.sync(() => {
              stop()
              view.clearTimeout(timer)
              for (const animation of animations) animation.cancel()
            }),
        )
      }),
    ),
)
