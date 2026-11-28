/* @license Adapted from Fluid Functionalism 1f716642. MIT. See ../../fluid/NOTICE. */
import { Mount } from '@effect/ui'
import type { Html } from '@effect/ui/html'
import { Effect, Queue, Schema, Stream } from 'effect'
import { sizeMap, type SizeVariant } from '../../fluid/lib/size'
import { typeStyles } from '../../fluid/lib/type-scale'

export const SizeMeasurement = Schema.Struct({
  x: Schema.Number,
  y: Schema.Number,
  height: Schema.Number,
  width: Schema.Number,
  panelWidth: Schema.Number,
  panelHeight: Schema.Number,
  font: Schema.Number,
  gap: Schema.Number,
  left: Schema.Number,
  right: Schema.Number,
})
type SizeMeasurement = typeof SizeMeasurement.Type

const controls = 'button,[role=option],[data-slot=input-container],[data-slot=checkbox-field]'
const glyph = 'svg,input[type=checkbox]'
const px = (value: string) => Number.parseFloat(value) || 0

export const ObserveSize = Mount.makeStream(
  'Showcase.Sizes/Measure',
  { args: {} },
  (region: HTMLElement) =>
    Stream.callback<SizeMeasurement | null>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const document = region.ownerDocument
          const view = document.defaultView
          if (!view) return () => undefined
          let frame = 0
          let last = ''
          let pointer: { x: number; y: number } | undefined
          let observed: Element | undefined
          const schedule = () => {
            if (frame === 0) frame = view.requestAnimationFrame(read)
          }
          const resize = new view.ResizeObserver(schedule)
          resize.observe(region)
          const publish = (value: SizeMeasurement | null) => {
            const key = JSON.stringify(value)
            if (key === last) return
            last = key
            Queue.offerUnsafe(queue, value)
          }
          const read = () => {
            frame = 0
            const hit = pointer
              ? document
                  .elementsFromPoint(pointer.x, pointer.y)
                  .find((element) => region.contains(element))
              : document.activeElement
            const target = hit?.closest(glyph) ?? hit?.closest(controls)
            if (target !== observed) {
              if (observed) resize.unobserve(observed)
              observed =
                target instanceof view.Element && region.contains(target) ? target : undefined
              if (observed) resize.observe(observed)
            }
            if (!observed) return publish(null)
            const targetBox = observed.getBoundingClientRect()
            const panel = region.getBoundingClientRect()
            const style = view.getComputedStyle(observed)
            publish({
              x: targetBox.left - panel.left,
              y: targetBox.top - panel.top,
              width: targetBox.width,
              height: targetBox.height,
              panelWidth: panel.width,
              panelHeight: panel.height,
              font: px(style.fontSize),
              gap: px(style.columnGap),
              left: px(style.paddingLeft),
              right: px(style.paddingRight),
            })
          }
          const moved = (event: PointerEvent) => {
            if (event.pointerType === 'touch') return
            pointer = { x: event.clientX, y: event.clientY }
            schedule()
          }
          const left = () => {
            pointer = undefined
            schedule()
          }
          region.addEventListener('pointermove', moved, { passive: true })
          region.addEventListener('pointerleave', left)
          region.addEventListener('focusin', left)
          region.addEventListener('focusout', schedule)
          return () => {
            resize.disconnect()
            view.cancelAnimationFrame(frame)
            region.removeEventListener('pointermove', moved)
            region.removeEventListener('pointerleave', left)
            region.removeEventListener('focusin', left)
            region.removeEventListener('focusout', schedule)
          }
        }),
        (dispose) => Effect.sync(dispose),
      ),
    ),
)

function tokenRows(raw: SizeMeasurement, step: SizeVariant) {
  const { controlHeight, icon } = sizeMap[step]
  const [padding, itemPadding, gap] = step === 'default' ? [12, 8, 8] : [10, 6, 4]
  const text = typeStyles.body[step].size
  const near = (a: number, b: number) => Math.abs(a - b) < 1
  const rows: Array<readonly [string, number]> = []
  if (near(raw.height, controlHeight)) rows.push(['control', controlHeight])
  if (near(raw.width, icon) && near(raw.height, icon)) rows.push(['icon', icon])
  if (near(raw.font, text)) rows.push(['text', text])
  if (near(raw.left, padding) || near(raw.right, padding)) rows.push(['px', padding])
  else if (near(raw.left, itemPadding) || near(raw.right, itemPadding))
    rows.push(['itemPx', itemPadding])
  if (near(raw.gap, gap)) rows.push(['gap', gap])
  return rows
}

export function sizeReadout<Msg>(h: Html.H<Msg>, raw: SizeMeasurement | null, step: SizeVariant) {
  if (!raw) return undefined
  const rows = tokenRows(raw, step)
  const width = rows.length ? 100 : 165
  const height = Math.max(1, rows.length) * 16 + 12
  const x = Math.max(4, Math.min(raw.x, raw.panelWidth - width - 4))
  const roomBelow = raw.y + raw.height + height + 8 <= raw.panelHeight
  const y = roomBelow ? raw.y + raw.height + 8 : Math.max(4, raw.y - height - 8)
  return [
    h.div
      .attr('aria-hidden', 'true')
      .class(
        'pointer-events-none absolute z-20 border border-[var(--fluid-accent,#6B97FF)] bg-[color-mix(in_oklab,var(--fluid-accent,#6B97FF)_20%,transparent)]',
      )
      .style({
        left: raw.x + 'px',
        top: raw.y + 'px',
        width: raw.width + 'px',
        height: raw.height + 'px',
      }),
    h.div
      .attr('aria-hidden', 'true')
      .class(
        'pointer-events-none absolute inset-x-0 z-20 h-px bg-[var(--fluid-accent,#6B97FF)] opacity-40',
      )
      .style({ top: raw.y + 'px' }),
    h.output
      .attr('data-size-readout', '')
      .attr('aria-live', 'off')
      .class(
        'pointer-events-none absolute z-30 rounded-md border border-border bg-background px-2 py-1.5 font-mono text-[11px] leading-4 text-foreground shadow-md',
      )
      .style({ left: x + 'px', top: y + 'px' })
      .children(
        rows.length
          ? rows.map(([token, number]) =>
              h.div.key(token).children(h.strong.children(token), ' ' + number + 'px'),
            )
          : 'outside the ladder · ' + Math.round(raw.width) + ' × ' + Math.round(raw.height),
      ),
  ]
}
