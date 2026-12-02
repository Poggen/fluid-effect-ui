/* @license Adapted from Fluid Functionalism 1f716642. MIT, copyright 2026 Micka Touillaud. See ../../fluid/NOTICE. */
import { Command, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { CodeBlock } from './highlighted-code'
import type { InputCopyWrite } from '@effect-ui-visuals/fluid/input-copy'
import { Tabs } from '@effect-ui-visuals/fluid/tabs'
import { Effect, Schema, type Scope } from 'effect'
import { fontWeights } from '../../fluid/lib/font-weight'
import { shapeMap } from '../../fluid/lib/shape'
import { Appearance } from './preferences'
import { revealIcon } from './system-reveal-tidepool'

const Tier = Schema.Literals(['fast', 'moderate', 'slow'])
type Tier = typeof Tier.Type
const semibold = { fontVariationSettings: fontWeights.semibold }
const focus =
  'outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]'
const muted = 'text-site-caption text-muted-foreground'
const trackWidth = { fast: 'w-1/3', moderate: 'w-2/3', slow: 'w-full' } as const
const tokens = {
  fast: {
    enter: 80,
    exit: 60,
    bounce: 0,
    easing: 'linear(0, 0.3799, 0.7399, 0.9052, 0.9679, 0.9896, 0.9967, 1)',
    usage: 'hover, fades',
    hold: 220,
    rest: 150,
  },
  moderate: {
    enter: 160,
    exit: 120,
    bounce: 0,
    easing:
      'linear(0, 0.1271, 0.3486, 0.5509, 0.7049, 0.8122, 0.8832, 0.9286, 0.957, 0.9743, 0.9848, 0.9911, 0.9948, 0.997, 0.9983, 1)',
    usage: 'dropdowns, tabs',
    hold: 400,
    rest: 200,
  },
  slow: {
    enter: 240,
    exit: 160,
    bounce: 0.12,
    easing:
      'linear(0, 0.0556, 0.1792, 0.3257, 0.4695, 0.5975, 0.7043, 0.7895, 0.8549, 0.9035, 0.9384, 0.9627, 0.9791, 0.9897, 0.9962, 1, 1.002, 1.0028, 1.003, 1.0027, 1.0023, 1.0019, 1.0015, 1)',
    usage: 'dialogs, drawers',
    hold: 560,
    rest: 250,
  },
} as const
const exitEase = 'ease-out'

const components = {
  fast: [
    ['Fluid hover', '/fluid-hover'],
    ['Focus rings'],
    ['Checkbox', '/components/checkbox-group'],
    ['Radio', '/components/radio-group'],
    ['Tooltip', '/components/tooltip'],
    ['Table rows', '/components/table'],
    ['Card grid', '/components/card'],
    ['Input copy', '/components/input-copy'],
    ['Slider', '/components/slider'],
    ['Select', '/components/select'],
    ['Combobox', '/components/combobox'],
    ['Command menu', '/components/command-menu'],
    ['Color picker', '/components/color-picker'],
    ['Date picker', '/components/date-picker'],
    ['Accordion', '/components/accordion'],
  ],
  moderate: [
    ['Dropdown', '/components/dropdown'],
    ['Tabs indicator', '/components/tabs'],
    ['Carousel dots', '/components/carousel-dots'],
    ['Calendar month', '/components/calendar'],
    ['Banner dismiss', '/components/banner'],
    ['Switch thumb', '/components/switch'],
    ['Chat bubbles', '/components/chat-message'],
    ['Mobile drawer'],
    ['Sidebar', '/components/sidebar'],
    ['Selection merge / split', '/components/checkbox-group'],
    ['Reveal (product)', '/reveal'],
  ],
  slow: [
    ['Dialog', '/components/dialog'],
    ['Ask-user questions', '/components/ask-user-questions'],
    ['Thinking steps', '/components/thinking-steps'],
    ['Reveal (landing)', '/reveal'],
  ],
} as const

function springTrack<Msg>(
  h: Html.H<Msg>,
  options: {
    readonly tier: Tier
    readonly mode: 'comparison' | 'reference'
    readonly action: Msg
    readonly round: string
    readonly atEnd: boolean
    readonly leaving?: boolean
    readonly busy?: boolean
  },
) {
  const { tier, mode, action, round, atEnd, leaving, busy } = options
  const token = tokens[tier]
  const compact = mode === 'reference'
  const ball = compact ? '24px' : '32px'
  return h.button
    .attrs({
      type: 'button',
      'data-motion-track': tier,
      'data-motion-end': atEnd ? 'true' : 'false',
      'aria-label': compact ? 'Play ' + tier + ' enter then exit' : 'Run the ' + tier + ' spring',
      'aria-disabled': busy ? 'true' : undefined,
    })
    .class(
      'flex cursor-pointer items-center bg-muted ' +
        round +
        ' ' +
        focus +
        ' ' +
        (compact ? 'h-7 px-0.5 ' + trackWidth[tier] : 'h-10 w-full px-1'),
    )
    .on('click', action)
    .children(
      h.span.class('@container relative flex w-full').children(
        h.span
          .attr('aria-hidden', 'true')
          .attr('data-motion-ball', '')
          .class(
            'block size-(--motion-ball) bg-foreground transition-transform duration-(--motion-duration) ease-(--motion-ease) motion-reduce:duration-0 motion-reduce:transition-none ' +
              round,
          )
          .style({
            '--motion-ball': ball,
            '--motion-duration': (leaving ? token.exit : token.enter) + 'ms',
            '--motion-ease': leaving ? exitEase : token.easing,
            transform: atEnd ? 'translateX(calc(100cqi - var(--motion-ball)))' : 'translateX(0)',
          }),
      ),
    )
}

const ReferencePhase = Schema.Literals(['ready', 'enter', 'exit'])
const ReferenceMessage = UiSchema.TaggedEnum({ Played: {}, Settled: { phase: ReferencePhase } })
const SettleTrack = Command.make(
  'Showcase.Motion/SettleTrack',
  { args: { phase: ReferencePhase, duration: Schema.Natural }, mode: 'switch' },
  ({ phase, duration }) =>
    Effect.sleep(duration).pipe(Effect.as(ReferenceMessage.Settled({ phase }))),
)
export const SpringReference = Html.component({
  name: 'Showcase.MotionReference',
  props: Schema.Struct({ appearance: Appearance, tier: Tier }),
  model: ReferencePhase,
  message: ReferenceMessage,
  restore: false,
}).make({
  init: () => 'ready',
  update: {
    Played: ($) =>
      $.model === 'ready'
        ? $.set('enter').run(
            SettleTrack.make({ phase: 'exit', duration: tokens[$.props.tier].hold }),
          )
        : $.model,
    Settled: ($, { phase }) =>
      phase === 'exit'
        ? $.set('exit').run(
            SettleTrack.make({ phase: 'ready', duration: tokens[$.props.tier].rest }),
          )
        : $.set(phase),
  },
  view: (h, phase) => {
    const { appearance, tier } = h.props
    const token = tokens[tier]
    const search = new URLSearchParams(Object.entries(appearance)).toString()
    const linkClass = 'text-site-body text-muted-foreground transition-colors hover:text-foreground'
    return h.div
      .attr('data-motion-reference', tier)
      .class('flex flex-col gap-4 py-6 ' + (tier === 'fast' ? '' : 'border-t border-border'))
      .children(
        h.div
          .class('flex flex-col gap-0.5')
          .children(
            h.span.class('text-site-body text-foreground').style(semibold).children(tier),
            h.span
              .class(muted)
              .children(
                '→ ',
                h.code.class('font-mono').children('spring.' + tier),
                ' ' + token.enter / 1000 + 's',
                tier === 'fast' ? '' : ' bounce ' + token.bounce,
              ),
            h.span
              .class(muted)
              .children(
                '← ',
                h.code.class('font-mono').children('spring.' + tier + '.exit'),
                ' ' + token.exit / 1000 + 's',
              ),
          ),
        springTrack(h, {
          tier,
          mode: 'reference',
          action: ReferenceMessage.Played(),
          round: appearance.shape === 'sharp' ? 'rounded-none' : 'rounded-full',
          atEnd: phase === 'enter',
          leaving: phase !== 'enter',
          busy: phase !== 'ready',
        }),
        h.div.class('flex flex-wrap gap-x-3 gap-y-1').children(
          components[tier].map(([label, href]) =>
            href
              ? h.a
                  .key(label)
                  .class(linkClass)
                  .attr('href', href + '?' + search)
                  .children(label)
              : h.span.key(label).class(linkClass).children(label),
          ),
        ),
      )
  },
})

const Mode = Schema.Literals(['speeds', 'modal'])
const Tab = Schema.Literals(['Preview', 'Code'])
const Side = Schema.Literals(['same', 'faster'])
const Message = UiSchema.TaggedEnum({
  Selected: { tab: Tab },
  Played: {},
  Toggled: { side: Side },
})
const code = {
  speeds:
    'const spring = {\n  fast:     { enter: 80,  exit: 60,  bounce: 0 },\n  moderate: { enter: 160, exit: 120, bounce: 0 },\n  slow:     { enter: 240, exit: 160, bounce: 0.12 },\n}\n\n// Use the spring for entry and its faster tween for exit.\n// Apply motion-reduce:transition-none to remove travel.',
  modal:
    '// Both enter on the same 240ms spring.\n// Change only the exit duration.\nconst sameExit = 400\nconst fasterExit = 160\n\n// On close: fade to opacity 0 and scale to 0.95.\n// Keep the fade and skip scale under prefers-reduced-motion.',
}
function motionModal<Msg>(h: Html.H<Msg>, open: boolean, side: typeof Side.Type) {
  const motion = 'duration-(--motion-duration) ease-(--motion-ease)'
  return h.div
    .attrs({
      'aria-hidden': 'true',
      'data-motion-modal': side,
      'data-open': open ? 'true' : 'false',
    })
    .class(
      'relative flex h-[200px] w-full items-center justify-center overflow-hidden rounded-xl border border-border bg-background',
    )
    .style({
      '--motion-duration':
        (open ? tokens.slow.enter : side === 'same' ? 400 : tokens.slow.exit) + 'ms',
      '--motion-ease': open ? tokens.slow.easing : exitEase,
    })
    .children(
      h.div
        .attr('data-motion-backdrop', '')
        .class(
          'pointer-events-none absolute inset-0 bg-foreground/5 transition-opacity ' +
            motion +
            (open ? ' opacity-100' : ' opacity-0'),
        ),
      h.div
        .attr('data-motion-card', '')
        .class(
          'pointer-events-none relative z-10 flex w-4/5 flex-col gap-2.5 rounded-xl border border-border bg-card p-4 shadow-xl transition-[opacity,scale] motion-reduce:scale-100 ' +
            motion +
            (open ? ' opacity-100 scale-100' : ' opacity-0 scale-95'),
        )
        .children(
          h.div.class('absolute right-3 top-3 h-4 w-4 rounded-full bg-foreground/10'),
          h.div.class('h-3 w-1/2 rounded-full bg-foreground/10'),
          h.div.class('mt-1 h-2 w-full rounded-full bg-foreground/6'),
          h.div.class('h-2 w-full rounded-full bg-foreground/6'),
          h.div.class('h-2 w-2/5 rounded-full bg-foreground/6'),
          h.div
            .class('mt-3 flex justify-end gap-2')
            .children(
              h.div.class('h-6 w-16 rounded-md bg-foreground/10'),
              h.div.class('h-6 w-16 rounded-md bg-foreground/10'),
            ),
        ),
    )
}

export const MotionSpecimen = Html.component({
  name: 'Showcase.MotionSpecimen',
  props: Schema.Struct({ appearance: Appearance, mode: Mode }),
  model: Schema.Struct({
    tab: Tab,
    atEnd: Schema.Boolean,
    same: Schema.Boolean,
    faster: Schema.Boolean,
  }),
  message: Message,
  restore: false,
}).make({
  init: () => ({ tab: 'Preview', atEnd: false, same: false, faster: false }),
  update: {
    Selected: ($, { tab }) => $.evolve({ tab }),
    Played: ($) => $.evolve({ atEnd: !$.model.atEnd }),
    Toggled: ($, { side }) =>
      $.evolve({
        same: side === 'same' ? !$.model.same : $.model.same,
        faster: side === 'faster' ? !$.model.faster : $.model.faster,
      }),
  },
  view: (h, model) => {
    const { appearance, mode } = h.props
    const comparison = mode === 'speeds'
    const preview = comparison
      ? h.div.class('flex w-full max-w-md flex-col gap-5').children(
          Tier.literals.map((tier) => {
            const token = tokens[tier]
            return h.div
              .key(tier)
              .class('flex flex-col gap-1.5')
              .children(
                h.div
                  .class('flex items-baseline gap-2 text-site-body')
                  .children(
                    h.span.class('text-foreground').style(semibold).children(tier),
                    h.span
                      .class('font-mono text-[11px] leading-3.5 text-muted-foreground')
                      .children(token.enter / 1000 + 's · bounce ' + token.bounce),
                    h.span
                      .class('ml-auto hidden text-site-caption text-muted-foreground sm:inline')
                      .children(token.usage),
                  ),
                springTrack(h, {
                  tier,
                  mode: 'comparison',
                  round: appearance.shape === 'sharp' ? 'rounded-none' : 'rounded-full',
                  action: Message.Played(),
                  atEnd: model.atEnd,
                }),
              )
          }),
          h.p
            .class('text-center ' + muted)
            .children('Click a track (or replay) to fire all three springs.'),
        )
      : h.div.class('flex w-full max-w-2xl flex-col items-center gap-4').children(
          h.div.class('grid w-full gap-5 sm:grid-cols-2').children(
            Side.literals.map((side) =>
              h.div
                .key(side)
                .class('flex min-w-0 flex-col items-center gap-3')
                .children(
                  motionModal(h, model[side], side),
                  Button(h, {
                    variant: 'secondary',
                    buttonSize: 'compact',
                    shape: appearance.shape,
                    ariaLabel:
                      side === 'same'
                        ? 'Toggle the modal with the same exit speed'
                        : 'Toggle the modal with the faster exit speed',
                    children: ['Toggle modal'],
                    onPress: Message.Toggled({ side }),
                  }).attr('aria-pressed', model[side] ? 'true' : 'false'),
                  h.span
                    .class('flex items-center justify-center gap-2 ' + muted)
                    .children(
                      h.span.attr('aria-hidden', 'true').children(side === 'same' ? '❌' : '✅'),
                      side === 'same'
                        ? 'Same exit time — drags on the way out'
                        : 'Faster exit — gone a tier quicker',
                    ),
                ),
            ),
          ),
          h.p
            .class('text-center ' + muted)
            .children(
              'Toggle one, then the other — both open on ',
              h.span.class('font-mono').children('spring.slow'),
              '. Only the close differs.',
            ),
        )
    return h.div
      .attr('data-motion-specimen', mode)
      .class(
        'not-typeset relative isolate w-full min-w-0 border border-border/60 ' +
          shapeMap[appearance.shape].container,
      )
      .children(
        Tabs<typeof Message.Type, InputCopyWrite | Scope.Scope>(h, {
          key: 'motion-preview',
          value: model.tab,
          ariaLabel: comparison ? 'Spring preview mode' : 'Modal preview mode',
          className:
            'mx-0 my-0 min-h-[52px] rounded-t-[inherit] border-b border-border/60 px-3 py-3',
          shape: appearance.shape,
          size: appearance.size,
          keepMounted: true,
          onSelected: (value) => Message.Selected({ tab: value === 'Code' ? 'Code' : 'Preview' }),
          items: [
            {
              value: 'Preview',
              label: 'Preview',
              panel: h.div
                .class(
                  'flex min-w-0 w-full items-center justify-center px-4 py-12 sm:px-8 ' +
                    (comparison ? '' : 'min-h-[320px]'),
                )
                .children(preview),
            },
            {
              value: 'Code',
              label: 'Code',
              panel: CodeBlock(h, {
                id: 'motion-' + mode + '-code',
                code: code[mode],
                language: 'typescript',
                hideHeader: true,
                label: 'Example source',
                shape: appearance.shape,
                size: appearance.size,
              }),
            },
          ],
        }),
        comparison &&
          Button(h, {
            variant: 'ghost',
            buttonSize: 'icon',
            shape: appearance.shape,
            className: 'absolute right-3 top-3 z-20',
            ariaLabel: 'Replay animation',
            children: [revealIcon(h, 'replay')],
            onPress: Message.Played(),
          }),
      )
  },
})
