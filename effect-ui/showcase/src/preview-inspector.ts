import { Mount } from '@effect/ui'
import type { Html } from '@effect/ui/html'
import { Effect, Queue, Schema, Stream } from 'effect'

export const PreviewMeasurement = Schema.Struct({
  name: Schema.String,
  left: Schema.Number,
  top: Schema.Number,
  width: Schema.Number,
  height: Schema.Number,
  padding: Schema.String,
})

type Measurement = typeof PreviewMeasurement.Type
const controls = 'button,input,select,textarea,a,[role="checkbox"],[role="switch"]'

export const ObservePreview = Mount.makeStream(
  'Showcase/InspectPreview',
  { args: {} },
  (layer: HTMLElement) =>
    Stream.callback<Measurement | null>((queue) =>
      Effect.acquireRelease(
        Effect.sync(() => {
          const document = layer.ownerDocument
          const window = document.defaultView
          const preview = layer.parentElement
          if (!window || !preview) return () => undefined
          let previous = ''
          let frame = 0
          const publish = (measurement: Measurement | null) => {
            const next = JSON.stringify(measurement)
            if (previous === next) return
            previous = next
            Queue.offerUnsafe(queue, measurement)
          }
          const move = (event: PointerEvent) => {
            window.cancelAnimationFrame(frame)
            frame = window.requestAnimationFrame(() => {
              const hit = document
                .elementsFromPoint(event.clientX, event.clientY)
                .find(
                  (element) =>
                    element !== layer && element !== preview && preview.contains(element),
                )
              if (!hit) return publish(null)
              const control = hit.closest(controls)
              const target = control && preview.contains(control) ? control : hit
              const box = target.getBoundingClientRect()
              const origin = preview.getBoundingClientRect()
              publish({
                name: target.localName,
                left: Math.round(box.left - origin.left),
                top: Math.round(box.top - origin.top),
                width: Math.round(box.width),
                height: Math.round(box.height),
                padding: window.getComputedStyle(target).padding,
              })
            })
          }
          const leave = () => {
            window.cancelAnimationFrame(frame)
            publish(null)
          }
          layer.addEventListener('pointermove', move)
          layer.addEventListener('pointerleave', leave)
          return () => {
            window.cancelAnimationFrame(frame)
            layer.removeEventListener('pointermove', move)
            layer.removeEventListener('pointerleave', leave)
          }
        }),
        (cleanup) => Effect.sync(cleanup),
      ),
    ),
)

export function inspectionReadout<Msg>(h: Html.H<Msg>, measurement: Measurement | null) {
  const ruler = 'pointer-events-none absolute z-10 text-[var(--fluid-accent)]'
  return [
    h.div
      .attr('aria-hidden', 'true')
      .class(
        ruler +
          ' inset-x-0 top-0 h-2 bg-[repeating-linear-gradient(90deg,currentColor_0_1px,transparent_1px_8px)]',
      ),
    h.div
      .attr('aria-hidden', 'true')
      .class(
        ruler +
          ' inset-y-0 left-0 w-2 bg-[repeating-linear-gradient(0deg,currentColor_0_1px,transparent_1px_8px)]',
      ),
    measurement !== null &&
      h.div
        .attr('aria-hidden', 'true')
        .class(
          'pointer-events-none absolute z-10 border border-[var(--fluid-accent)] bg-[color-mix(in_srgb,var(--fluid-accent)_15%,transparent)]',
        )
        .style({
          left: measurement.left + 'px',
          top: measurement.top + 'px',
          width: measurement.width + 'px',
          height: measurement.height + 'px',
        }),
    h.output
      .attr('aria-label', 'Element measurements')
      .class(
        'pointer-events-none absolute bottom-2 right-2 z-10 rounded-sm border border-border bg-background px-2 py-1 text-site-caption text-foreground',
      )
      .children(
        measurement === null
          ? 'Point at an element to measure it'
          : measurement.name +
              ' · ' +
              measurement.width +
              ' × ' +
              measurement.height +
              ' · padding ' +
              measurement.padding,
      ),
  ]
}
