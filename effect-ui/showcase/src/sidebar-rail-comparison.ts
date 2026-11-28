/* @license Derived from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Effect, Queue, Schema, Stream } from 'effect'
import { Appearance } from './preferences'
import './sidebar-rail-comparison.css'
import { AnimateRailTransform } from '@effect-ui-visuals/fluid/sidebar'
import { sidebarIcon as icon } from './sidebar-example-data'

const phases = ['rest', 'hover-0', 'hover-1', 'hover-2', 'hover-3', 'away'] as const
const Phase = Schema.Literals(phases)
const durations = {
  rest: 900,
  'hover-0': 1600,
  'hover-1': 1600,
  'hover-2': 1600,
  'hover-3': 1600,
  away: 1500,
}
const groups: readonly {
  readonly label: string
  readonly items: readonly { readonly label: string; readonly icon: string }[]
}[] = [
  {
    label: 'Workspace',
    items: [
      { label: 'Chat', icon: 'message-circle' },
      { label: 'Agents', icon: 'brain' },
      { label: 'Knowledge', icon: 'square-library' },
    ],
  },
  {
    label: 'Operations',
    items: [
      { label: 'Runs', icon: 'play' },
      { label: 'Evals', icon: 'star' },
      { label: 'Settings', icon: 'settings' },
    ],
  },
]
const center = (index: number) => (index < 3 ? 56 + 36 * index : 177 + 36 * (index - 3))
const Frame = Schema.Struct({ phase: Phase, reduced: Schema.Boolean })
const ObserveRail = Mount.makeStream(
  'Showcase.SidebarRail/Clock',
  { args: { paused: Schema.Boolean } },
  (root: HTMLElement, initial, changes) =>
    Stream.callback<typeof Frame.Type>((queue) =>
      Effect.gen(function* () {
        const view = root.ownerDocument.defaultView
        if (!view) return
        const media = view.matchMedia('(prefers-reduced-motion: reduce)')
        let paused = initial.paused
        let visible = false
        let index = 0
        let timer: number | undefined
        const stop = () => {
          if (timer !== undefined) view.clearTimeout(timer)
          timer = undefined
        }
        const emit = () =>
          Queue.offerUnsafe(queue, { phase: phases[index] ?? 'rest', reduced: media.matches })
        const step = () => {
          stop()
          emit()
          if (visible && !paused && !media.matches)
            timer = view.setTimeout(
              () => {
                index = (index + 1) % phases.length
                step()
              },
              durations[phases[index] ?? 'rest'],
            )
        }
        const observer = new view.IntersectionObserver(
          ([entry]) => {
            visible = (entry?.intersectionRatio ?? 0) >= 0.35
            step()
          },
          { threshold: 0.35 },
        )
        yield* Effect.acquireRelease(
          Effect.sync(() => {
            observer.observe(root)
            media.addEventListener('change', step)
            step()
          }),
          () =>
            Effect.sync(() => {
              stop()
              observer.disconnect()
              media.removeEventListener('change', step)
            }),
        )
        yield* Effect.forkScoped(
          Stream.runForEach(changes, (args) =>
            Effect.sync(() => {
              paused = args.paused
              step()
            }),
          ),
        )
      }),
    ),
)
const Message = UiSchema.TaggedEnum({ Frame: Frame.fields, Paused: {} })
export const SidebarRailComparison = Html.component({
  name: 'Showcase.SidebarRailComparison',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Struct({ phase: Phase, reduced: Schema.Boolean, paused: Schema.Boolean }),
  message: Message,
}).make({
  init: () => ({ phase: 'rest', reduced: false, paused: false }),
  update: {
    Frame: ($, frame) => $.evolve(frame),
    Paused: ($) => $.evolve({ paused: !$.model.paused }),
  },
  view: (h, model) => {
    const phase = model.reduced ? 'hover-1' : model.phase
    const index = phase.startsWith('hover-') ? Number(phase.slice(6)) : null
    const engaged = index !== null
    const shape = h.props.appearance.shape
    const container =
      shape === 'pill' ? 'rounded-3xl' : shape === 'sharp' ? 'rounded-[1px]' : 'rounded-xl'
    const tile =
      shape === 'pill' ? 'rounded-full' : shape === 'sharp' ? 'rounded-[1px]' : 'rounded-md'
    const cursor = (x: number, y: number) =>
      !model.reduced &&
      h.span
        .attrs({ 'aria-hidden': 'true', 'data-rail-cursor': '' })
        .class('pointer-events-none absolute left-0 top-0 z-30')
        .onMount(AnimateRailTransform({ x, y, unit: 'px', tier: 'cursor', reduced: model.reduced }))
        .style({ transform: `translate(${x}px,${y}px)` })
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
    const brand = (small = false) =>
      h.span
        .class(
          `flex shrink-0 items-center justify-center bg-foreground text-background ${tile} ${small ? 'size-5 text-[10px]' : 'mb-1 size-6 text-[11px]'}`,
        )
        .children('A')
    const panelClass = `relative z-20 h-80 overflow-hidden border border-border bg-background ${container}`
    return h.div
      .attrs({ 'data-rail-phase': phase, 'data-rail-reduced': String(model.reduced) })
      .onMount(ObserveRail({ paused: model.paused }).pipe(Mount.map(Message.Frame)))
      .class('w-full min-w-0 space-y-3 p-4')
      .children(
        h.div.class('flex justify-end').children(
          h.button
            .attrs({
              type: 'button',
              'aria-label': model.paused ? 'Play rail comparison' : 'Pause rail comparison',
              'aria-pressed': String(model.paused),
            })
            .class(
              'rounded px-2 py-1 text-site-caption text-muted-foreground hover:bg-hover focus-visible:ring-1',
            )
            .on('click', Message.Paused())
            .children(model.paused ? 'Play' : 'Pause'),
        ),
        h.div
          .class(
            'flex w-full flex-col items-center gap-6 sm:flex-row sm:items-start sm:justify-center',
          )
          .children(
            h.div.class('flex w-full min-w-0 max-w-[340px] flex-col gap-2').children(
              h.div.class(panelClass).children(
                h.div
                  .class(
                    'absolute inset-y-0 left-0 flex w-11 flex-col items-center gap-1 border-r border-border/60 pt-2',
                  )
                  .children(
                    brand(),
                    groups.flatMap((group, g) => [
                      g > 0 && h.span.attr('aria-hidden', 'true').class('my-1 h-px w-6 bg-border'),
                      ...group.items.map((item, i) =>
                        h.span
                          .class(
                            `flex size-8 items-center justify-center rounded-lg transition-colors duration-80 ${index === g * 3 + i ? 'bg-hover text-foreground' : 'text-muted-foreground'}`,
                          )
                          .children(icon(h, item.icon)),
                      ),
                    ]),
                  ),
                index !== null &&
                  h.span
                    .key(String(index))
                    .attrs({ 'data-rail-tooltip': '', 'aria-hidden': 'true' })
                    .class(
                      'absolute z-20 rounded-md bg-foreground px-2 py-1 text-[11px] leading-none text-background motion-safe:animate-[rail-tooltip_80ms_ease-out_500ms_both]',
                    )
                    .style({ left: '52px', top: `${center(index) - 10}px` })
                    .children(groups.flatMap((g) => g.items)[index]?.label ?? ''),
                cursor(index !== null ? 20 : 210, index !== null ? center(index) + 2 : 260),
              ),
              h.p
                .class('text-center text-site-caption text-muted-foreground')
                .children('❌ Icon rail: six glyphs, one tooltip at a time'),
            ),
            h.div.class('flex w-full min-w-0 max-w-[340px] flex-col gap-2').children(
              h.div.class(panelClass).children(
                h.div
                  .class('flex items-start pl-3.5 pt-3.5')
                  .children(
                    h.span
                      .class(
                        `flex size-7 items-center justify-center rounded-md ${phase === 'hover-0' ? 'bg-hover text-foreground' : 'text-muted-foreground'}`,
                      )
                      .children(icon(h, 'panel-left')),
                  ),
                h.div
                  .attrs({ 'data-rail-peek': '', 'aria-hidden': String(!engaged) })
                  .class(
                    `absolute inset-y-2 left-2 z-10 flex w-44 flex-col gap-0.5 overflow-hidden bg-surface-2 p-2 shadow-surface-3 ${container}`,
                  )
                  .onMount(
                    AnimateRailTransform({
                      x: engaged ? 0 : -108,
                      y: 0,
                      unit: '%',
                      tier: 'peek',
                      reduced: model.reduced,
                    }),
                  )
                  .style({ transform: engaged ? 'translateX(0)' : 'translateX(-108%)' })
                  .children(
                    h.div
                      .class('flex items-center gap-2 px-1 pb-1 pt-0.5')
                      .children(
                        brand(true),
                        h.span
                          .class('text-[12px] font-semibold text-foreground')
                          .children('Aurora AI'),
                      ),
                    groups.flatMap((group, g) => [
                      h.span
                        .class(
                          'flex h-8 shrink-0 items-center px-2 text-[12px] text-muted-foreground',
                        )
                        .children(group.label),
                      ...group.items.map((item, i) =>
                        h.div
                          .class(
                            `flex h-7 shrink-0 items-center gap-2 rounded-lg px-2 ${g === 0 && i === 0 ? 'bg-active' : ''}`,
                          )
                          .children(
                            icon(h, item.icon).attrs({ width: '14', height: '14' }),
                            h.span.class('text-[12px] text-foreground').children(item.label),
                            g === 0 &&
                              i === 0 &&
                              h.span
                                .class('ml-auto text-muted-foreground')
                                .children(
                                  icon(h, 'more-vertical').attrs({ width: '14', height: '14' }),
                                ),
                          ),
                      ),
                    ]),
                  ),
                cursor(
                  phase === 'hover-0' ? 26 : engaged ? 72 : 210,
                  phase === 'hover-0' ? 26 : engaged ? 90 : 260,
                ),
              ),
              h.p
                .class('text-center text-site-caption text-muted-foreground')
                .children('✅ Peek on hover: the whole sidebar, one hover'),
            ),
          ),
      )
  },
})
