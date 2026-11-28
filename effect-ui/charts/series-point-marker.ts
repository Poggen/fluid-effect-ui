import { Component, Mount } from '@effect/ui'
import type { Html } from '@effect/ui/html'
import { Effect, Schema } from 'effect'

export const SeriesPointMarkerProps = Schema.Struct({
  dataKey: Schema.String,
  index: Schema.Number,
  cx: Schema.Number,
  cy: Schema.Number,
  revealDelay: Schema.Number,
  revealEpoch: Schema.Number,
  enterDuration: Schema.Number,
  fill: Schema.optionalKey(Schema.String),
  stroke: Schema.optionalKey(Schema.String),
  strokeWidth: Schema.optionalKey(Schema.Number),
  ringGap: Schema.optionalKey(Schema.Number),
  outlineWidth: Schema.optionalKey(Schema.Number),
  outlineColor: Schema.optionalKey(Schema.String),
  radius: Schema.optionalKey(Schema.Number),
  enterBlur: Schema.optionalKey(Schema.Number),
  fadeOnHover: Schema.optionalKey(Schema.Boolean),
  inactiveOpacity: Schema.optionalKey(Schema.Number),
  inactiveBlur: Schema.optionalKey(Schema.Number),
  showActiveHighlight: Schema.optionalKey(Schema.Boolean),
})

export type SeriesPointMarkerProps = typeof SeriesPointMarkerProps.Type

const entranceAttribute = 'data-bkm-series-point-enter'
const Tokens = Schema.fromJsonString(
  Schema.Tuple([
    Schema.String,
    Schema.String,
    Schema.String,
    Schema.String,
    Schema.String,
    Schema.String,
  ]),
)
const token = (value: number) => (Object.is(value, -0) ? '-0' : String(value))
const read = (element: Element) =>
  Schema.decodeUnknownSync(Tokens)(element.getAttribute(entranceAttribute))

const Entrance = Mount.make('Bklit.SeriesPointMarkerEntrance', { args: {} }, (element: Element) =>
  Effect.acquireRelease(
    Effect.sync(() => {
      let animation: Animation | undefined
      let accepted: ReadonlyArray<string> | undefined
      const reconcile = (next: ReadonlyArray<string>) => {
        if (accepted?.every((value, index) => value === next[index])) return
        animation?.cancel()
        animation = element.animate(
          [
            { opacity: 0, filter: `blur(${next[5]}px)` },
            { opacity: 1, filter: 'blur(0px)' },
          ],
          {
            delay: Number(next[3]) * 1000,
            duration: Number(next[4]) * 1000,
            easing: 'cubic-bezier(0.85, 0, 0.15, 1)',
            fill: 'backwards',
          },
        )
        accepted = next
      }
      const observer = new MutationObserver((records) => {
        for (let index = 0; index < records.length; index += 1) {
          const next = records[index + 1]
          reconcile(
            next === undefined ? read(element) : Schema.decodeUnknownSync(Tokens)(next.oldValue),
          )
        }
      })
      observer.observe(element, {
        attributes: true,
        attributeFilter: [entranceAttribute],
        attributeOldValue: true,
      })
      try {
        reconcile(read(element))
      } catch (error) {
        observer.disconnect()
        throw error
      }
      return () => {
        observer.disconnect()
        animation?.cancel()
      }
    }),
    (release) => Effect.sync(release),
  ).pipe(Effect.as(Component.noop)),
)

/** Native SVG child. Parent owns configuration; a stable view key retains the exact entrance Animation. */
export function SeriesPointMarker<M>(h: Html.H<M>, props: SeriesPointMarkerProps) {
  const {
    cx,
    cy,
    fill,
    stroke,
    strokeWidth = 2,
    ringGap = 2,
    outlineWidth = 0,
    outlineColor,
    radius = 5,
  } = props
  const resolvedStroke = stroke ?? fill ?? 'currentColor'
  const ringOuter = strokeWidth > 0 ? radius + ringGap + strokeWidth : radius
  const configuration = Schema.encodeSync(Tokens)([
    props.dataKey,
    token(props.index),
    token(props.revealEpoch),
    token(props.revealDelay),
    token(props.enterDuration),
    token(props.enterBlur ?? 2),
  ])
  return h.g.attr('transform', `translate(${cx}, ${cy})`).children(
    h.g
      .attr(entranceAttribute, configuration)
      .onMount(Entrance())
      .children(
        outlineWidth > 0 &&
          h.circle.attrs({
            cx: '0',
            cy: '0',
            fill: 'none',
            r: String(ringOuter + outlineWidth / 2),
            stroke: outlineColor ?? resolvedStroke,
            'stroke-width': String(outlineWidth),
          }),
        h.circle.attrs({ cx: '0', cy: '0', fill, r: String(radius) }),
        strokeWidth > 0 &&
          h.circle.attrs({
            cx: '0',
            cy: '0',
            fill: 'none',
            r: String(radius + ringGap + strokeWidth / 2),
            stroke: resolvedStroke,
            'stroke-width': String(strokeWidth),
          }),
      ),
  )
}
