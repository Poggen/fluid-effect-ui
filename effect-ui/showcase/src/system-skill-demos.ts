/* @license Adapted from Fluid Functionalism 1f716642. MIT, copyright 2026 Micka Touillaud. */
import { Command, Component, Mount, UiSchema, type View } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Toolbar } from 'effect/ui/kit'
import { Button } from '@effect-ui-visuals/fluid/button'
import { InputCopy, InputCopyWrite } from '@effect-ui-visuals/fluid/input-copy'
import { Tabs, TabsHeadless } from '@effect-ui-visuals/fluid/tabs'
import { checkIcon } from '../../fluid/native-menu'
import { ObserveFluidHover, fluidHoverClasses } from '../../fluid/fluid-hover-motion'
import { fontWeights } from '../../fluid/lib/font-weight'
import { shapeMap } from '../../fluid/lib/shape'
import { cn } from '../../fluid/lib/utils'
import { Effect, Schema } from 'effect'
import { Appearance } from './preferences'
import { SkillPlayback, SkillSide, type SkillPlaybackFrame } from './skill-playback'

type AppearanceValue = typeof Appearance.Type
const Side = SkillSide
const CompareProps = Schema.Struct({ appearance: Appearance })
const captions = {
  generic: ['❌', 'Generic AI output'],
  skill: ['✅', 'With the skill'],
} as const

function comparison<Msg, R>(
  h: Html.H<Msg>,
  appearance: AppearanceValue,
  generic: View.Content<Msg, R>,
  skill: View.Content<Msg, R>,
  bare = false,
  playback?: { kind: 'tabs' | 'menu'; onFrame: (frame: SkillPlaybackFrame) => Msg },
) {
  const shape = shapeMap[appearance.shape]
  const grid = h.div
    .attr('data-keyboard-scope', '')
    .attr('data-skill-playback', playback?.kind)
    .class('relative grid w-full max-w-xl grid-cols-1 gap-5 sm:grid-cols-2')
  const owner =
    playback === undefined
      ? grid
      : grid.onMount(SkillPlayback({ kind: playback.kind }).pipe(Mount.map(playback.onFrame)))
  return h.div
    .class(
      'not-typeset flex w-full min-w-0 justify-center border border-border/60 px-4 py-8 sm:px-6',
      shape.container,
    )
    .children(
      owner.children(
        Side.literals.map((side) =>
          h.figure
            .key(side)
            .class('group/skill-side flex min-w-0 flex-col items-center gap-3')
            .children(
              h.div
                .attr('data-side', side)
                .class(
                  'relative w-full min-w-0 overflow-hidden',
                  shape.container,
                  !bare && 'flex h-[196px] items-center justify-center',
                )
                .children(side === 'generic' ? generic : skill),
              h.figcaption
                .class(
                  'text-site-caption text-muted-foreground group-data-skill-active/skill-side:text-foreground',
                )
                .children(
                  h.span.attr('aria-hidden', 'true').children(captions[side][0]),
                  ' ',
                  captions[side][1],
                ),
            ),
        ),
        playback !== undefined &&
          h.svg
            .attrs({
              'data-skill-cursor': '',
              'aria-hidden': 'true',
              width: '18',
              height: '18',
              viewBox: '0 0 24 24',
            })
            .class('invisible pointer-events-none absolute -left-[3px] -top-[3px] z-30')
            .children(
              h.path
                .attrs({
                  d: 'm4 4 7.07 17 2.51-7.39L21 11.07z',
                  'stroke-width': '1.5',
                  'stroke-linejoin': 'round',
                })
                .class('fill-foreground stroke-background'),
            ),
      ),
    )
}

const TabsItems = ['Overview', 'Activity', 'Settings'] as const
const TabName = Schema.Literals(TabsItems)
const TabMessage = UiSchema.TaggedEnum({ Picked: { side: Side, value: TabName } })
const isTab = Schema.is(TabName)
const SkillTabs = Html.component({
  name: 'Showcase.SkillTabs',
  props: CompareProps,
  model: Schema.Struct({ generic: TabName, skill: TabName }),
  message: TabMessage,
  restore: false,
}).make({
  init: () => ({ generic: 'Overview', skill: 'Overview' }),
  update: ($, { side, value }) => $.set({ ...$.model, [side]: value }),
  view: (h, model) => {
    const appearance = h.props.appearance
    const { shape, size } = appearance
    const generic = TabsHeadless(h, {
      key: 'generic-tabs',
      props: { value: model.generic, tabs: TabsItems.map((value) => ({ value })), loopFocus: true },
      onEmit: {
        Selected: ({ value }) =>
          isTab(value) ? TabMessage.Picked({ side: 'generic', value }) : undefined,
      },
      view: (parts) =>
        parts.root(h.div).children(
          parts
            .list(h.div)
            .attr('aria-label', 'Generic example tabs')
            .class('inline-flex')
            .children(
              TabsItems.map((value) =>
                parts
                  .tab({ element: h.button, value })
                  .class(
                    cn(
                      'h-9 px-3 text-site-body text-muted-foreground outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring)] hover:bg-muted/60 data-[skill-script-hover]:bg-muted/60',
                      shapeMap[shape].bg,
                      value === model.generic &&
                        'bg-muted font-semibold text-foreground hover:bg-muted data-[skill-script-hover]:bg-muted',
                    ),
                  )
                  .children(value),
              ),
            ),
          TabsItems.map((value) =>
            parts.panel({ element: h.div, value })?.class('sr-only').children(value),
          ),
        ),
    })
    const native = Tabs(h, {
      key: 'native-tabs',
      ariaLabel: 'Skill example tabs',
      value: model.skill,
      shape,
      size,
      items: TabsItems.map((label) => ({
        value: label,
        label,
        panel: h.div.class('sr-only').children(label),
      })),
      onSelected: (value) =>
        TabMessage.Picked({ side: 'skill', value: isTab(value) ? value : model.skill }),
    })
    return comparison(h, appearance, generic, native, false, {
      kind: 'tabs',
      onFrame: ({ side, index }) =>
        TabMessage.Picked({ side, value: TabsItems[index] ?? model[side] }),
    })
  },
})

const MenuNames = ['Inbox', 'Drafts', 'Sent', 'Archive', 'Trash'] as const
const MenuName = Schema.Literals(MenuNames)
const totals: Record<typeof MenuName.Type, number> = {
  Inbox: 12,
  Drafts: 3,
  Sent: 48,
  Archive: 210,
  Trash: 7,
}
const MenuMessage = UiSchema.TaggedEnum({ Picked: { side: Side, value: MenuName } })
const rowClass =
  'relative z-10 flex h-9 w-full shrink-0 items-center gap-2 px-3 text-left text-site-body text-foreground outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]'
const SkillMenu = Html.component({
  name: 'Showcase.SkillMenu',
  props: CompareProps,
  model: Schema.Struct({ generic: MenuName, skill: MenuName }),
  message: MenuMessage,
  restore: false,
}).make({
  init: () => ({ generic: 'Inbox', skill: 'Inbox' }),
  update: ($, { side, value }) => $.set({ ...$.model, [side]: value }),
  view: (h, model) => {
    const appearance = h.props.appearance
    const shape = shapeMap[appearance.shape]
    const menu = (side: typeof Side.Type) =>
      Toolbar(h, {
        key: side + '-menu',
        props: {
          orientation: 'vertical',
          loopFocus: true,
          items: MenuNames.map((value) => ({ value })),
        },
        view: (parts) => {
          const fluid = side === 'skill'
          const root = parts
            .root(h.div)
            .attrs({
              role: 'group',
              'aria-label': fluid ? 'Skill example menu' : 'Generic example menu',
              'data-fluid-hover-root': fluid ? '' : undefined,
            })
            .class('relative isolate flex w-full flex-col p-2')
          const owner = fluid ? root.onMount(ObserveFluidHover({ reducedMotion: 'user' })) : root
          return owner.children(
            fluid &&
              h.div
                .attrs({ 'aria-hidden': 'true', 'data-skill-selected-row': '' })
                .class(
                  'pointer-events-none absolute inset-x-2 top-0 h-9 bg-selected/50 transition-transform duration-160 motion-reduce:transition-none',
                  shape.bg,
                )
                .style({ transform: `translateY(${8 + MenuNames.indexOf(model[side]) * 36}px)` }),
            fluid &&
              h.div
                .attrs({ 'aria-hidden': 'true', 'data-slot': 'fluid-hover-highlight' })
                .class(fluidHoverClasses, shape.bg),
            MenuNames.map((value, index) => {
              const selected = model[side] === value
              const button = parts
                .button({ value, element: h.button })
                .attrs({
                  'aria-label': value,
                  'aria-pressed': selected ? 'true' : 'false',
                  'data-fluid-hover-index': fluid ? String(index) : undefined,
                })
                .class(
                  rowClass,
                  shape.item,
                  !fluid && 'hover:bg-selected data-[skill-script-hover]:bg-selected',
                  !fluid && selected && 'bg-selected/50 font-bold',
                )
                .on('click', MenuMessage.Picked({ side, value }))
              const label = fluid
                ? h.span.class('inline-grid').children(
                    h.span
                      .class(
                        'col-start-1 row-start-1 transition-[font-variation-settings] duration-80 motion-reduce:transition-none',
                      )
                      .style({
                        fontVariationSettings: selected ? fontWeights.semibold : fontWeights.normal,
                      })
                      .children(value),
                    h.span
                      .attr('aria-hidden', 'true')
                      .class('invisible col-start-1 row-start-1')
                      .style({ fontVariationSettings: fontWeights.semibold })
                      .children(value),
                  )
                : value
              return button.children(
                label,
                h.span
                  .class('text-site-caption tabular-nums text-muted-foreground')
                  .children(String(totals[value])),
                h.span
                  .attr('aria-hidden', 'true')
                  .class('ml-auto flex size-4 shrink-0 items-center justify-center')
                  .children(
                    fluid
                      ? h.svg
                          .attrs({
                            width: '16',
                            height: '16',
                            viewBox: '0 0 24 24',
                            fill: 'none',
                            stroke: 'currentColor',
                            'stroke-width': '2',
                          })
                          .children(
                            h.path
                              .attrs({ d: 'M4 12L9 17L20 6', pathLength: '1' })
                              .class(
                                'transition-[stroke-dashoffset] motion-reduce:transition-none',
                                selected ? 'duration-80' : 'duration-40',
                              )
                              .style({
                                strokeDasharray: '1',
                                strokeDashoffset: selected ? '0' : '1',
                              }),
                          )
                      : selected && checkIcon(h, 16),
                  ),
              )
            }),
          )
        },
      })
    return comparison(h, appearance, menu('generic'), menu('skill'), true, {
      kind: 'menu',
      onFrame: ({ side, index }) =>
        MenuMessage.Picked({ side, value: MenuNames[index] ?? model[side] }),
    })
  },
})

const CopyCommand = 'npx skills add mickadesign/fluid-functionalism'
const CopyMessage = UiSchema.TaggedEnum({
  Copy: {},
  Completed: { ok: Schema.Boolean, generation: Schema.Int },
  Expired: { generation: Schema.Int },
})
const ExpireCopy = Command.make(
  'Showcase/SkillGenericCopyFeedback',
  {
    args: { generation: Schema.Int },
    mode: 'switch',
  },
  ({ generation }) =>
    Effect.sleep('2 seconds').pipe(Effect.as(CopyMessage.Expired({ generation }))),
)
const SkillCopy = Html.component({
  name: 'Showcase.SkillCopy',
  props: CompareProps,
  model: Schema.Struct({
    state: Schema.Literals(['idle', 'copied', 'failed']),
    generation: Schema.Int,
  }),
  message: CopyMessage,
  restore: false,
}).make({
  init: () => ({ state: 'idle', generation: 0 }),
  update: {
    Copy: ($) => {
      const generation = $.model.generation + 1
      return $.evolve({ generation }).run(
        InputCopyWrite.make({ value: CopyCommand, generation }).pipe(
          Command.map((result) =>
            result._tag === 'Completed' ? CopyMessage.Completed(result) : Component.noop,
          ),
        ),
      )
    },
    Completed: ($, { ok, generation }) =>
      generation === $.model.generation
        ? $.evolve({ state: ok ? 'copied' : 'failed' }).run(ExpireCopy.make({ generation }))
        : $.model,
    Expired: ($, { generation }) =>
      generation === $.model.generation ? $.evolve({ state: 'idle' }) : $.model,
  },
  view: (h, { state }) => {
    const appearance = h.props.appearance
    const { size, shape } = appearance
    const glyph =
      state === 'copied'
        ? checkIcon(h, 14)
        : h.svg
            .attrs({
              width: '14',
              height: '14',
              viewBox: '0 0 24 24',
              fill: 'none',
              stroke: 'currentColor',
              'stroke-width': '1.5',
              'aria-hidden': 'true',
            })
            .children(
              h.rect.attrs({ x: '9', y: '9', width: '13', height: '13', rx: '2' }),
              h.path.attr('d', 'M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1'),
            )
    const generic = h.div
      .class(
        'flex h-9 w-full max-w-[240px] items-center gap-1 border border-border bg-background pl-3 pr-1',
        shapeMap[shape].bg,
      )
      .children(
        h.span
          .class('min-w-0 flex-1 truncate font-mono text-site-caption text-muted-foreground')
          .children(CopyCommand),
        h.button
          .attrs({ type: 'button', 'aria-label': 'Copy command with generic control' })
          .class(
            'flex h-7 shrink-0 items-center gap-1.5 px-1.5 text-site-caption text-muted-foreground outline-none hover:text-foreground focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring)]',
            shapeMap[shape].bg,
          )
          .on('click', CopyMessage.Copy())
          .children(glyph, state === 'idle' ? 'Copy' : state === 'copied' ? 'Copied!' : 'Failed'),
        h.span
          .attr('role', 'status')
          .class('sr-only')
          .children(state === 'idle' ? '' : state === 'copied' ? 'Copied' : 'Copy failed'),
      )
    return comparison(
      h,
      appearance,
      generic,
      InputCopy(h, {
        key: 'skill-native-copy',
        props: {
          id: 'skill-comparison-copy',
          accessibleLabel: 'Copy command with Fluid field',
          value: CopyCommand,
          align: 'left',
          shape,
          size,
          className: 'w-full max-w-[240px]',
        },
      }),
    )
  },
})

const Actions = Schema.Literals(['Skip', 'Continue'])
const PressMessage = UiSchema.TaggedEnum({ Pressed: { side: Side, action: Actions } })
const SkillPress = Html.component({
  name: 'Showcase.SkillPress',
  props: CompareProps,
  model: Schema.NullOr(PressMessage.cases.Pressed),
  message: PressMessage,
  restore: false,
}).make({
  init: () => null,
  update: ($, message) => $.set(message),
  view: (h, pressed) => {
    const appearance = h.props.appearance
    const { shape } = appearance
    const buttons = (side: typeof Side.Type) =>
      h.div.class('flex w-full flex-col items-center gap-4').children(
        Actions.literals.map((action) => {
          const compact = action === 'Skip'
          const width = compact ? '' : 'w-full max-w-64'
          const onPress = PressMessage.Pressed({ side, action })
          if (side === 'skill')
            return Button(h, {
              buttonSize: compact ? 'compact' : 'default',
              variant: 'primary',
              shape,
              className: width,
              onPress,
              children: [action],
            })
          return h.button
            .key(action)
            .attrs({ type: 'button', 'data-generic-press': action })
            .class(
              'relative inline-flex items-center justify-center bg-foreground text-background outline-none hover:bg-foreground/90 active:scale-90 active:bg-[color-mix(in_oklab,var(--foreground)_80%,var(--background))] transition-[scale,background-color] duration-150 ease-out focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring)] motion-reduce:transition-none',
              compact ? 'h-7 px-3 text-site-caption' : 'h-9 text-site-body',
              width,
              shapeMap[shape].bg,
            )
            .on('click', onPress)
            .children(action)
        }),
        h.output
          .attr('aria-live', 'polite')
          .class('sr-only')
          .children(pressed?.side === side ? pressed.action + ' pressed' : ''),
      )
    return comparison(h, appearance, buttons('generic'), buttons('skill'))
  },
})

export function skillSpecimen<Msg>(h: Html.H<Msg>, title: string, appearance: AppearanceValue) {
  const props = { appearance }
  switch (title) {
    case 'Tabs':
      return SkillTabs(h, { props })
    case 'Menu':
      return SkillMenu(h, { props })
    case 'Copy field':
      return SkillCopy(h, { props })
    case 'Button press':
      return SkillPress(h, { props })
    default:
      return undefined
  }
}
