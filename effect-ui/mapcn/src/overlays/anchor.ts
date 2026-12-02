/* @license Mapcn Effect UI port. MIT. See ../../LICENSE. */
import { Mount } from '@effect/ui'
import { Effect, Queue, Schema, Stream } from 'effect'
import { MapSession } from '../runtime.js'

export const Anchor = Schema.Literals([
  'center',
  'top',
  'bottom',
  'left',
  'right',
  'top-left',
  'top-right',
  'bottom-left',
  'bottom-right',
])
const Alignment = Schema.Literals(['auto', 'map', 'viewport'])
export const GeographicAnchorProps = Schema.Struct({
  longitude: Schema.Finite,
  latitude: Schema.Finite,
  anchor: Schema.optionalKey(Anchor),
  offset: Schema.optionalKey(Schema.Tuple([Schema.Finite, Schema.Finite])),
  rotation: Schema.optionalKey(Schema.Finite),
  rotationAlignment: Schema.optionalKey(Alignment),
  pitchAlignment: Schema.optionalKey(Alignment),
  draggable: Schema.optionalKey(Schema.Boolean),
  opacity: Schema.optionalKey(Schema.Union([Schema.Finite, Schema.String])),
  opacityWhenCovered: Schema.optionalKey(Schema.Union([Schema.Finite, Schema.String])),
})
export type GeographicAnchorProps = typeof GeographicAnchorProps.Type
export const AnchorFact = Schema.Struct({
  phase: Schema.Literals(['ready', 'start', 'drag', 'end']),
  longitude: Schema.Finite,
  latitude: Schema.Finite,
})
export type AnchorFact = typeof AnchorFact.Type

/**
 * MapLibre positions an inert carrier, never the renderer's retained node.
 * Mirroring its public element preserves globe occlusion, world wrapping,
 * pitch and rotation without adopting DOM behind Effect UI's back.
 */
export const BindGeographicAnchor = Mount.makeStream(
  'Mapcn/GeographicAnchor',
  { args: GeographicAnchorProps },
  (node: HTMLElement, initial, changes) =>
    Stream.callback<AnchorFact, never, MapSession>((queue) =>
      Effect.gen(function* () {
        const { map, libre } = yield* (yield* MapSession).ready
        const resource = yield* Effect.acquireRelease(
          Effect.sync(() => {
            const document = node.ownerDocument
            const carrier = document.createElement('span')
            carrier.setAttribute('aria-hidden', 'true')
            carrier.inert = true
            carrier.style.pointerEvents = 'none'
            const make = (props: GeographicAnchorProps) =>
              new libre.Marker({
                element: carrier,
                anchor: props.anchor ?? 'center',
                offset: props.offset ? [props.offset[0], props.offset[1]] : [0, 0],
                rotation: props.rotation ?? 0,
                rotationAlignment: props.rotationAlignment ?? 'auto',
                pitchAlignment: props.pitchAlignment ?? 'auto',
                subpixelPositioning: true,
                opacity: props.opacity ?? 1,
                opacityWhenCovered: props.opacityWhenCovered ?? 0.2,
              })
                .setLngLat([props.longitude, props.latitude])
                .addTo(map)
            let current = initial
            let marker = make(initial)
            let pointer:
              | {
                  id: number
                  x: number
                  y: number
                  anchorX: number
                  anchorY: number
                  dragging: boolean
                }
              | undefined
            let suppressClick = false
            const mirror = () => {
              node.style.transform = carrier.style.transform
              node.style.opacity = carrier.style.opacity
              const covered = carrier.classList.contains('maplibregl-marker-covered')
              node.style.visibility = covered ? 'hidden' : 'visible'
              node.inert = covered
            }
            const observer = new MutationObserver(mirror)
            observer.observe(carrier, { attributes: true, attributeFilter: ['style', 'class'] })
            const size = () => {
              carrier.style.width = `${node.offsetWidth}px`
              carrier.style.height = `${node.offsetHeight}px`
            }
            const resize = new ResizeObserver(size)
            resize.observe(node)
            size()
            mirror()
            const report = (phase: AnchorFact['phase']) => {
              const value = marker.getLngLat()
              Queue.offerUnsafe(queue, { phase, longitude: value.lng, latitude: value.lat })
            }
            report('ready')
            const down = (event: PointerEvent) => {
              if (!current.draggable || event.button !== 0 || !event.isPrimary) return
              const position = map.project(marker.getLngLat())
              pointer = {
                id: event.pointerId,
                x: event.clientX,
                y: event.clientY,
                anchorX: position.x,
                anchorY: position.y,
                dragging: false,
              }
              node.setPointerCapture(event.pointerId)
              event.stopPropagation()
            }
            const move = (event: PointerEvent) => {
              if (!pointer || pointer.id !== event.pointerId) return
              const dx = event.clientX - pointer.x,
                dy = event.clientY - pointer.y
              if (!pointer.dragging && Math.hypot(dx, dy) < 3) return
              if (!pointer.dragging) {
                pointer.dragging = true
                report('start')
              }
              event.preventDefault()
              marker.setLngLat(map.unproject([pointer.anchorX + dx, pointer.anchorY + dy]))
              mirror()
              report('drag')
            }
            const up = (event: PointerEvent) => {
              if (!pointer || pointer.id !== event.pointerId) return
              if (pointer.dragging) {
                suppressClick = true
                report('end')
              }
              pointer = undefined
              if (node.hasPointerCapture(event.pointerId))
                node.releasePointerCapture(event.pointerId)
            }
            const click = (event: MouseEvent) => {
              if (!suppressClick) return
              suppressClick = false
              event.preventDefault()
              event.stopImmediatePropagation()
            }
            node.addEventListener('pointerdown', down)
            node.addEventListener('pointermove', move)
            node.addEventListener('pointerup', up)
            node.addEventListener('pointercancel', up)
            node.addEventListener('click', click, true)
            return {
              update: (next: GeographicAnchorProps) => {
                if (next.anchor !== current.anchor) {
                  marker.remove()
                  marker = make(next)
                } else {
                  if (
                    !pointer?.dragging &&
                    (next.longitude !== current.longitude || next.latitude !== current.latitude)
                  )
                    marker.setLngLat([next.longitude, next.latitude])
                  marker.setOffset(next.offset ? [next.offset[0], next.offset[1]] : [0, 0])
                  marker.setRotation(next.rotation ?? 0)
                  marker.setRotationAlignment(next.rotationAlignment ?? 'auto')
                  marker.setPitchAlignment(next.pitchAlignment ?? 'auto')
                  marker.setOpacity(next.opacity ?? 1, next.opacityWhenCovered ?? 0.2)
                }
                current = next
                mirror()
              },
              dispose: () => {
                node.removeEventListener('pointerdown', down)
                node.removeEventListener('pointermove', move)
                node.removeEventListener('pointerup', up)
                node.removeEventListener('pointercancel', up)
                node.removeEventListener('click', click, true)
                observer.disconnect()
                resize.disconnect()
                marker.remove()
              },
            }
          }),
          (resource) => Effect.sync(() => resource.dispose()),
        )
        yield* Stream.runForEach(changes, (next) => Effect.sync(() => resource.update(next))).pipe(
          Effect.forkScoped,
        )
      }),
    ),
)
