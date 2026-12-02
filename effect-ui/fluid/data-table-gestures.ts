import { Mount } from '@effect/ui'
import { bindDrag } from '@ui-sdk/core'
import { Effect, Queue, Stream } from 'effect'
import { Message, type Move } from './data-table-state.js'
import { dragPreview } from './data-table-drag-preview.js'
import { columnAt, dataTableKeydown, DataTableKeyboard, sortColumn } from './data-table-keyboard.js'

type Resize = {
  readonly kind: 'resize'
  readonly element: HTMLElement
  readonly id: string
  readonly start: number
  readonly width: number
}
type Reorder = {
  readonly kind: 'column' | 'row'
  readonly element: HTMLElement
  readonly id: string
  readonly start: number
  readonly origin: { readonly x: number; readonly y: number }
}
type Gesture = Resize | Reorder

export const ObserveDataTableGestures = Mount.makeStream(
  'FluidDataTable/ObserveGestures',
  { args: DataTableKeyboard },
  (root: HTMLElement, options) =>
    Stream.callback<Message>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const document = root.ownerDocument
          const window = document.defaultView
          if (!window) return () => undefined
          let gesture: Gesture | undefined
          let preview: ReturnType<typeof dragPreview>
          let releaseDrag: (() => void) | undefined
          let suppressClick = false
          const publish = (message: Message) => Queue.offerUnsafe(queue, message)
          const targetFor = (event: PointerEvent, current: Reorder): Move | undefined => {
            const target = document
              .elementFromPoint(event.clientX, event.clientY)
              ?.closest<HTMLElement>(
                current.kind === 'row' ? '[data-grid-row]' : 'th[data-grid-column]',
              )
            if (!target || target.closest('[data-slot=data-table]') !== root) return
            const id = current.kind === 'row' ? target.dataset.gridRow : target.dataset.gridColumn
            if (!id || id === current.id) return
            const bounds = target.getBoundingClientRect()
            const before =
              current.kind === 'row'
                ? event.clientY < bounds.top + bounds.height / 2
                : event.clientX < bounds.left + bounds.width / 2
            return { id: current.id, target: id, placement: before ? 'before' : 'after' }
          }
          const resize = (position: number, current: Resize) =>
            publish(
              Message.Resize({ id: current.id, width: current.width + position - current.start }),
            )
          const clear = () => {
            releaseDrag?.()
            releaseDrag = undefined
            gesture = undefined
            preview?.release()
            preview = undefined
            root.removeAttribute('data-grid-dragging')
            root.querySelector('[data-grid-drop]')?.removeAttribute('data-grid-drop')
          }
          const start = (event: PointerEvent) => {
            if (
              gesture ||
              event.button !== 0 ||
              !event.isPrimary ||
              !(event.target instanceof window.Element)
            )
              return
            const element = event.target.closest<HTMLElement>(
              '[data-grid-resize],[data-grid-row-drag],[data-grid-column-drag]',
            )
            if (!element || element.closest('[data-slot=data-table]') !== root) return
            const { gridResize, gridRowDrag, gridColumnDrag } = element.dataset
            let current: Gesture
            if (gridResize) {
              const width = element.closest('th')?.getBoundingClientRect().width
              if (width === undefined) return
              current = { kind: 'resize', element, id: gridResize, start: event.clientX, width }
              event.preventDefault()
              element.focus({ preventScroll: true })
            } else {
              const id = gridRowDrag ?? gridColumnDrag
              if (!id) return
              current = {
                kind: gridRowDrag ? 'row' : 'column',
                element,
                id,
                start: gridRowDrag ? event.clientY : event.clientX,
                origin: { x: event.clientX, y: event.clientY },
              }
              if (current.kind === 'row') {
                event.preventDefault()
                element.focus({ preventScroll: true })
              }
            }
            gesture = current
            // Keep normal header activation below the existing five-pixel drag threshold.
            releaseDrag = bindDrag(element, event, {
              threshold: current.kind === 'resize' ? 0 : 5,
              cancelOnEscape: true,
              onMove: ({ event: move, x, y }) => {
                if (current.kind === 'resize') {
                  resize(x, current)
                  return
                }
                const position = current.kind === 'row' ? y : x
                if (Math.abs(position - current.start) < 5 && !preview) return
                preview ??= dragPreview(root, current.element, current.kind, current.origin)
                preview?.move(x, y)
                root.setAttribute('data-grid-dragging', current.kind)
                const target = targetFor(move, current)
                root.querySelector('[data-grid-drop]')?.removeAttribute('data-grid-drop')
                if (target) {
                  const nodes = root.querySelectorAll<HTMLElement>(
                    current.kind === 'row' ? '[data-grid-row]' : 'th[data-grid-column]',
                  )
                  const mark = [...nodes].find(
                    (node) =>
                      (current.kind === 'row' ? node.dataset.gridRow : node.dataset.gridColumn) ===
                      target.target,
                  )
                  mark?.setAttribute('data-grid-drop', target.placement)
                }
              },
              onEnd: (up, canceled) => {
                if (!canceled) {
                  if (current.kind === 'resize' && up.clientX !== current.start)
                    resize(up.clientX, current)
                  else if (current.kind !== 'resize' && root.hasAttribute('data-grid-dragging')) {
                    const target = targetFor(up, current)
                    if (target)
                      publish(
                        current.kind === 'row'
                          ? Message.RowMove(target)
                          : Message.ColumnMove(target),
                      )
                  }
                }
                clear()
              },
            })
          }
          // Capture above host delegation: keys and pointer samples must share one ordered lane.
          // The view's native handler still works before this Mount acquires.
          const keyboardRoot = root.getRootNode()
          const resizeKeydown = (event: Event) => {
            if (
              !(event instanceof window.KeyboardEvent) ||
              event.altKey ||
              event.ctrlKey ||
              event.metaKey ||
              event.shiftKey ||
              (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') ||
              !(event.target instanceof window.Element)
            )
              return
            const separator = event.target.closest<HTMLElement>('[data-grid-resize]')
            const id = separator?.dataset.gridResize
            if (!id || separator.closest('[data-slot=data-table]') !== root) return
            event.preventDefault()
            event.stopPropagation()
            publish(Message.ResizeStep({ id, delta: event.key === 'ArrowLeft' ? -16 : 16 }))
          }
          const keyboard = dataTableKeydown(root, window, options, publish)
          const click = (event: MouseEvent) => {
            if (suppressClick) {
              suppressClick = false
              event.preventDefault()
              event.stopImmediatePropagation()
              return
            }
            keyboard.clicked(event)
            if (event.defaultPrevented) return
            const target = event.target
            if (!event.shiftKey || !(target instanceof window.Element) || !target.closest('button'))
              return
            const column = columnAt(target)
            const id = column?.dataset.gridColumn
            if (!id || !column?.hasAttribute('data-grid-sortable')) return
            event.preventDefault()
            event.stopImmediatePropagation()
            publish(sortColumn(column, id))
          }
          const keydown = (event: KeyboardEvent) => {
            // Escape before the pointer crosses the SDK threshold must also cancel admission.
            if (event.key === 'Escape' && gesture) {
              suppressClick = true
              event.preventDefault()
              event.stopPropagation()
              clear()
            } else keyboard.keydown(event)
          }
          const pointerDown = (event: PointerEvent) => {
            suppressClick = false
            start(event)
          }
          keyboardRoot.addEventListener('keydown', resizeKeydown, true)
          root.addEventListener('pointerdown', pointerDown)
          root.addEventListener('click', click, true)
          root.addEventListener('keydown', keydown, true)
          window.addEventListener('keydown', keydown)
          return () => {
            keyboardRoot.removeEventListener('keydown', resizeKeydown, true)
            root.removeEventListener('pointerdown', pointerDown)
            root.removeEventListener('click', click, true)
            root.removeEventListener('keydown', keydown, true)
            window.removeEventListener('keydown', keydown)
            clear()
            keyboard.release()
          }
        }),
        (release) => Effect.sync(release),
      ),
    ),
)
