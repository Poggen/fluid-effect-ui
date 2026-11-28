import { Mount } from '@effect/ui'
import { Effect, Queue, Schema, Stream } from 'effect'

const Move = Schema.Struct({ id: Schema.String, target: Schema.String })
export const ObserveSavedViewDrag = Mount.makeStream(
  'Showcase/DataTable/SavedViewDrag',
  { args: { ids: Schema.Array(Schema.String) } },
  (root: HTMLElement, initial, changes) =>
    Stream.callback<typeof Move.Type>((queue) =>
      Effect.gen(function* () {
        const view = root.ownerDocument.defaultView
        if (!view) return
        let ids = initial.ids
        let drag:
          | {
              id: string
              pointer: number
              x: number
              element: HTMLElement
              transform: string
              zIndex: string
              started: boolean
            }
          | undefined
        let suppressClick = false
        const clear = () => {
          const current = drag
          drag = undefined
          if (!current) return
          current.element.style.transform = current.transform
          current.element.style.zIndex = current.zIndex
          current.element.removeAttribute('data-view-dragging')
          if (current.element.hasPointerCapture(current.pointer))
            current.element.releasePointerCapture(current.pointer)
        }
        const start = (event: PointerEvent) => {
          if (drag || event.button !== 0 || !(event.target instanceof view.Element)) return
          suppressClick = false
          const element = event.target.closest<HTMLElement>('[role=tab]')
          if (!element || !root.contains(element)) return
          const index = [...root.querySelectorAll('[role=tab]')].indexOf(element)
          const id = ids[index - 1]
          if (!id) return // Everyone is fixed.
          drag = {
            id,
            pointer: event.pointerId,
            x: event.clientX,
            element,
            transform: element.style.transform,
            zIndex: element.style.zIndex,
            started: false,
          }
        }
        const move = (event: PointerEvent) => {
          const current = drag
          if (!current || current.pointer !== event.pointerId) return
          const delta = event.clientX - current.x
          if (!current.started && Math.abs(delta) < 5) return
          current.started = true
          current.element.setPointerCapture(current.pointer)
          current.element.setAttribute('data-view-dragging', '')
          current.element.style.transform = `translateX(${delta}px)`
          current.element.style.zIndex = '40'
          event.preventDefault()
        }
        const end = (event: PointerEvent) => {
          const current = drag
          if (!current || current.pointer !== event.pointerId) return
          if (current.started) {
            suppressClick = true
            if (event.type === 'pointerup') {
              const tabs = [...root.querySelectorAll<HTMLElement>('[role=tab]')]
              const from = ids.indexOf(current.id)
              const candidates = tabs
                .slice(1)
                .flatMap((element, index) => {
                  const id = ids[index]
                  if (!id || id === current.id) return []
                  const box = element.getBoundingClientRect()
                  const center = box.left + box.width / 2
                  return (index < from ? event.clientX < center : event.clientX > center)
                    ? [{ id, distance: Math.abs(event.clientX - center) }]
                    : []
                })
                .sort((a, b) => a.distance - b.distance)
              const target = candidates[0]?.id
              if (target) Queue.offerUnsafe(queue, { id: current.id, target })
            }
          }
          clear()
        }
        const key = (event: KeyboardEvent) => {
          if (
            event.altKey &&
            !event.ctrlKey &&
            !event.metaKey &&
            !event.shiftKey &&
            (event.key === 'ArrowLeft' || event.key === 'ArrowRight') &&
            event.target instanceof view.Element
          ) {
            const tab = event.target.closest('[role=tab]')
            const index =
              [...root.querySelectorAll('[role=tab]')].findIndex((node) => node === tab) - 1
            const id = ids[index]
            const target = ids[index + (event.key === 'ArrowLeft' ? -1 : 1)]
            if (id && target) {
              event.preventDefault()
              event.stopImmediatePropagation()
              Queue.offerUnsafe(queue, { id, target })
            }
            return
          }
          if (event.key !== 'Escape' || !drag) return
          suppressClick = true
          event.preventDefault()
          event.stopPropagation()
          clear()
        }
        const click = (event: MouseEvent) => {
          if (!suppressClick) return
          suppressClick = false
          event.preventDefault()
          event.stopImmediatePropagation()
        }
        root.addEventListener('pointerdown', start)
        root.addEventListener('click', click, true)
        view.addEventListener('pointermove', move)
        view.addEventListener('pointerup', end)
        view.addEventListener('pointercancel', end)
        view.addEventListener('keydown', key, true)
        yield* Effect.addFinalizer(() =>
          Effect.sync(() => {
            root.removeEventListener('pointerdown', start)
            root.removeEventListener('click', click, true)
            view.removeEventListener('pointermove', move)
            view.removeEventListener('pointerup', end)
            view.removeEventListener('pointercancel', end)
            view.removeEventListener('keydown', key, true)
            clear()
          }),
        )
        yield* Stream.runForEach(changes, (next) =>
          Effect.sync(() => {
            ids = next.ids
          }),
        ).pipe(Effect.forkScoped)
      }),
    ),
)
