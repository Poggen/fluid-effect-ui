/* @license Adapted from Fluid Functionalism 1f716642. MIT, copyright 2026 Micka Touillaud. */
import { Component, Mount, UiSchema } from 'effect/ui'
import type { View } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Tabs } from '@effect-ui-visuals/fluid/tabs'
import { ChartStatFlow } from '@effect-ui-visuals/charts/stat-flow'
import { Schema } from 'effect'
import { fontWeights } from '../../fluid/lib/font-weight'
import { shapeMap } from '../../fluid/lib/shape'
import { typeClass } from '../../fluid/lib/type-scale'
import { Appearance, AppearancePatch, loadHeadingFonts } from './preferences'
import {
  AnimateWeightPointer,
  ObserveComparison,
  ObserveCount,
  PreserveHeadingFontPosition,
} from './typography-geometry'
import { TypographyEditor } from './system-typography-editor'
import { TypographyScale } from './typography-scale-demo'

const HeadingWeightMenu = Component.lazy('Showcase.TypographyHeadingWeight', () =>
  loadHeadingFonts().then(({ HeadingWeightMenu }) => HeadingWeightMenu),
)

type AppearanceValue = typeof Appearance.Type

export function typographyHeadingFont<Msg>(
  h: Html.H<Msg>,
  {
    appearance,
    weightOpen,
    onChange,
    onWeightOpen,
    onBrowse,
  }: {
    appearance: AppearanceValue
    weightOpen: boolean
    onChange: (patch: typeof AppearancePatch.Type) => Msg
    onWeightOpen: (open: boolean) => Msg
    onBrowse: Msg
  },
) {
  const { shape, size, font, family, weight } = appearance
  return h.div
    .class(
      'not-typeset w-full min-w-0 border border-border/60 px-5 py-6 sm:px-8 sm:py-8 ' +
        shapeMap[shape].container,
    )
    .children(
      h.div
        .attr('data-typography-heading-font', '')
        .class('flex w-full flex-col gap-6')
        .children(
          h.div
            .class('flex flex-wrap items-center justify-between gap-2')
            .onMount(PreserveHeadingFontPosition({ font: `${font}:${family ?? ''}:${weight}` }))
            .children(
              Tabs(h, {
                key: 'typography-heading-font',
                ariaLabel: 'Heading font',
                shape,
                size,
                value: font,
                onSelected: (value) =>
                  value === 'inter' || value === 'geist-serif'
                    ? onChange({ font: value })
                    : family === undefined
                      ? onBrowse
                      : onChange({ font: 'custom' }),
                items: [
                  { value: 'inter', label: 'Inter' },
                  { value: 'geist-serif', label: 'Geist Serif' },
                  { value: 'custom', label: family ?? 'Custom' },
                ],
              }),
              h.div.class('flex items-center gap-1').children(
                font === 'custom' &&
                  family !== undefined &&
                  HeadingWeightMenu(h, {
                    props: { family, weight: weight ?? 'auto', open: weightOpen, shape, size },
                    onEmit: {
                      OpenChanged: ({ open }) => onWeightOpen(open),
                      Picked: ({ weight }) => onChange({ weight }),
                    },
                  }),
                Button(h, {
                  variant: 'secondary',
                  buttonSize: 'compact',
                  shape,
                  onPress: onBrowse,
                  children: ['Browse Google Fonts'],
                }),
              ),
            ),
          h.div.class('flex flex-col gap-2').children(
            h.h3
              .class('text-site-display text-foreground')
              .style({ fontVariationSettings: font === 'inter' ? fontWeights.bold : 'normal' })
              .children('Getting started'),
            h.h3
              .class('text-site-title text-foreground')
              .style({ fontVariationSettings: fontWeights.semibold })
              .children('Install the components you need'),
            h.p
              .class('text-site-body text-muted-foreground')
              .children('Body text stays in Inter, so only the hierarchy changes voice.'),
          ),
        ),
    )
}

const pairClass = 'not-typeset grid w-full max-w-xl grid-cols-1 gap-5 sm:grid-cols-2'
const previewClass =
  'not-typeset flex w-full min-w-0 justify-center border border-border/60 px-4 py-8'
const compareFrame = 'relative flex min-w-0 items-center'
const tint = 'pointer-events-none absolute z-20 bg-[#F2555A]/45'
const guide = 'pointer-events-none absolute z-20 bg-[var(--fluid-accent,#6B97FF)]'
const shapePanel = (shape: AppearanceValue['shape']) =>
  'w-full border border-border/60 ' + shapeMap[shape].container

function caption<Msg>(h: Html.H<Msg>, correct: boolean, text: View.Input<Msg>) {
  return h.figcaption
    .class(
      'flex items-center justify-center gap-2 text-center text-site-caption text-muted-foreground',
    )
    .children(
      h.span.attr('aria-hidden', 'true').children(correct ? '✅' : '❌'),
      h.span.children(text, h.span.attr('data-compare-metric', '')),
    )
}

const WeightMessage = UiSchema.TaggedEnum({ Toggled: {}, Timed: { selected: Schema.Boolean } })
const WeightComparison = Html.component({
  name: 'Showcase.TypographyWeight',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Boolean,
  message: WeightMessage,
}).make({
  init: () => true,
  update: ($, message) => $.set(message._tag === 'Timed' ? message.selected : !$.model),
  view: (h, selected) => {
    const { size, shape } = h.props.appearance
    const label = 'Open the settings dialog'
    const values = [
      ['Weight only', false, ["'wght' 400", "'wght' 550"]],
      ['Weight + optical size', true, [fontWeights.normal, fontWeights.semibold]],
    ] as const
    return h.div.class(previewClass + ' ' + shapeMap[shape].container).children(
      h.div
        .class(pairClass)
        .onMount(
          AnimateWeightPointer({}).pipe(Mount.map((selected) => WeightMessage.Timed({ selected }))),
        )
        .attr('data-typography-weight', '')
        .children(
          values.map(([name, correct, settings]) =>
            h.figure
              .key(name)
              .class('flex min-w-0 flex-col items-center gap-3')
              .onMount(ObserveComparison({ kind: 'weight', state: Number(selected), size }))
              .children(
                h.div
                  .class(shapePanel(shape) + ' ' + compareFrame + ' p-1')
                  .attr('data-compare-frame', '')
                  .children(
                    h.span
                      .attr('aria-hidden', 'true')
                      .attr('data-compare-guide', '')
                      .class(guide + ' inset-y-2 w-px'),
                    h.span
                      .attr('aria-hidden', 'true')
                      .attr('data-compare-overflow', '')
                      .class(tint),
                    h.button
                      .attrs({
                        type: 'button',
                        'aria-pressed': selected ? 'true' : 'false',
                        'aria-label': name + ': ' + label,
                      })
                      .class(
                        'relative z-10 flex h-9 min-w-0 flex-1 cursor-pointer items-center gap-2 px-2 outline-none transition-colors duration-80 focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring)] hover:bg-hover ' +
                          shapeMap[shape].bg +
                          (selected ? ' bg-active' : ''),
                      )
                      .on('click', WeightMessage.Toggled())
                      .children(
                        h.span
                          .attr('data-compare-label', '')
                          .class(
                            typeClass('body', size) +
                              ' whitespace-nowrap transition-[color,font-variation-settings] duration-80 motion-reduce:transition-none ' +
                              (selected ? 'text-foreground' : 'text-muted-foreground'),
                          )
                          .style({ fontVariationSettings: settings[selected ? 1 : 0] })
                          .children(label),
                      ),
                    h.svg
                      .attrs({
                        'data-typography-pointer': '',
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
                    h.div
                      .attrs({ 'aria-hidden': 'true', 'data-compare-size': '' })
                      .class('invisible absolute left-0 top-0')
                      .children(
                        settings.map((setting) =>
                          h.span
                            .class(typeClass('body', size) + ' inline-block whitespace-nowrap')
                            .style({ fontVariationSettings: setting })
                            .children(label),
                        ),
                      ),
                  ),
                caption(h, correct, name),
              ),
          ),
        ),
    )
  },
})

const CounterMessage = UiSchema.TaggedEnum({ Counted: { count: Schema.Int } })
const CountComparison = Html.component({
  name: 'Showcase.TypographyNumbers',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Int,
  message: CounterMessage,
  restore: false,
}).make({
  init: () => 10,
  update: ($, { count }) => $.set(count),
  view: (h, count) => {
    const { size, shape } = h.props.appearance
    return h.div.class(previewClass + ' ' + shapeMap[shape].container).children(
      h.div
        .attr('data-typography-count', String(count))
        .class(pairClass)
        .onMount(ObserveCount({}).pipe(Mount.map((count) => CounterMessage.Counted({ count }))))
        .children(
          (
            [
              ['Proportional digits', 'normal-nums'],
              ['Tabular digits', 'tabular-nums'],
            ] as const
          ).map(([label, numeric]) =>
            h.figure
              .key(label)
              .class('flex min-w-0 flex-col items-center gap-3 ' + numeric)
              .onMount(ObserveComparison({ kind: 'digits', state: count, size }))
              .children(
                h.div
                  .attr('data-compare-frame', '')
                  .class(shapePanel(shape) + ' ' + compareFrame + ' p-1')
                  .children(
                    h.span
                      .attr('aria-hidden', 'true')
                      .attr('data-compare-guide', '')
                      .class(guide + ' inset-y-2 w-px'),
                    h.span
                      .attr('aria-hidden', 'true')
                      .attr('data-compare-overflow', '')
                      .class(tint),
                    h.div
                      .class('flex h-9 min-w-0 items-center px-2 ' + typeClass('body', size))
                      .children(
                        h.span
                          .attr('data-compare-label', '')
                          .class('whitespace-nowrap text-foreground')
                          .children(
                            numeric === 'normal-nums'
                              ? `Installed ${count} of 48 components`
                              : h.span.class('[&_[data-effect-stat-flow]]:contents').children(
                                  'Installed ',
                                  ChartStatFlow(h, {
                                    key: 'installed',
                                    props: {
                                      label: '',
                                      value: count,
                                      valueClassName: 'tabular-nums',
                                      labelClassName: 'hidden',
                                    },
                                  }),
                                  ' of 48 components',
                                ),
                          ),
                      ),
                    h.span
                      .attrs({ 'aria-hidden': 'true', 'data-compare-size': '' })
                      .class(
                        'invisible absolute left-0 top-0 whitespace-nowrap ' +
                          typeClass('body', size),
                      )
                      .children(),
                  ),
                caption(h, numeric === 'tabular-nums', label),
              ),
          ),
        ),
    )
  },
})

function trimComparison<Msg>(h: Html.H<Msg>, appearance: AppearanceValue) {
  const { shape, size } = appearance
  return h.div.class(previewClass + ' ' + shapeMap[shape].container).children(
    h.div.class(pairClass).children(
      [false, true].map((trimmed) =>
        h.figure
          .key(String(trimmed))
          .class('flex min-w-0 flex-col items-center gap-3')
          .onMount(ObserveComparison({ kind: 'trim', state: Number(trimmed), size }))
          .children(
            h.div.class(shapePanel(shape) + ' flex h-16 items-center justify-center').children(
              h.div
                .attr('data-compare-frame', '')
                .class(
                  'relative inline-flex bg-[var(--tint)] p-2 text-foreground ' +
                    shapeMap[shape].bg +
                    ' ' +
                    typeClass('body', size),
                )
                .children(
                  h.span
                    .attr('aria-hidden', 'true')
                    .attr('data-compare-guide', '')
                    .class(guide + ' inset-x-0 h-px -translate-y-1/2'),
                  h.span
                    .attr('aria-hidden', 'true')
                    .attr('data-compare-secondary-guide', '')
                    .class(guide + ' inset-x-0 h-px -translate-y-1/2'),
                  h.span.attr('aria-hidden', 'true').attr('data-compare-overflow', '').class(tint),
                  h.span.attr('aria-hidden', 'true').attr('data-compare-below', '').class(tint),
                  h.span
                    .attr('data-compare-label', '')
                    .class(
                      'relative z-10 whitespace-nowrap ' +
                        (trimmed ? '[text-box:trim-both_cap_alphabetic]' : ''),
                    )
                    .children(
                      h.span
                        .attr('aria-hidden', 'true')
                        .attr('data-compare-baseline', '')
                        .class('inline-block h-0 w-0 align-baseline'),
                      'Draft saved',
                    ),
                  h.span.attr('hidden', '').attr('data-compare-size', ''),
                ),
            ),
            caption(h, trimmed, trimmed ? 'Trimmed' : 'Untrimmed'),
          ),
      ),
    ),
  )
}

function wrapComparison<Msg>(h: Html.H<Msg>, appearance: AppearanceValue, heading: boolean) {
  const { shape, size } = appearance
  const sample = heading
    ? 'Give every component the same motion'
    : 'Hover glides from item to item instead of blinking, so the highlight always sits under your cursor.'
  return h.div.class(previewClass + ' ' + shapeMap[shape].container).children(
    h.div.class(pairClass).children(
      [false, true].map((correct) => {
        const technique = correct ? (heading ? 'balance' : 'pretty') : 'wrap'
        return h.figure
          .key(technique)
          .class('flex min-w-0 flex-col items-center gap-3')
          .children(
            h.div.class(shapePanel(shape) + ' px-4 py-5').children(
              h.p
                .attr('data-typography-wrap', technique)
                .class(
                  (heading
                    ? typeClass('title', size) + ' text-foreground'
                    : typeClass('body', size) + ' text-muted-foreground') +
                    ' w-[214px] max-w-full ' +
                    (technique === 'balance'
                      ? '[text-wrap:balance]'
                      : technique === 'pretty'
                        ? '[text-wrap:pretty]'
                        : '[text-wrap:wrap]'),
                )
                .style(heading ? { fontVariationSettings: fontWeights.semibold } : {})
                .children(sample),
            ),
            caption(h, correct, [
              h.code.children(technique),
              correct
                ? heading
                  ? ' evens the lines'
                  : ' brings a word down to join it'
                : heading
                  ? ' leaves a short last line'
                  : ' leaves one word alone',
            ]),
          )
      }),
    ),
  )
}

export function typographySpecimen<Msg>(
  h: Html.H<Msg>,
  title: string,
  appearance: AppearanceValue,
) {
  switch (title) {
    case 'The scale':
      return TypographyScale(h, { props: { appearance } })
    case 'Markdown':
      return TypographyEditor(h, { props: { appearance } })
    case 'Weight without reflow':
      return WeightComparison(h, { props: { appearance } })
    case 'Steady numbers':
      return CountComparison(h, { props: { appearance } })
    case 'Trimmed labels':
      return trimComparison(h, appearance)
    case 'Balanced headings':
      return wrapComparison(h, appearance, true)
    case 'Pretty paragraphs':
      return wrapComparison(h, appearance, false)
    default:
      return undefined
  }
}

const HeadingEvents = UiSchema.TaggedEnum({
  Changed: { patch: AppearancePatch },
  WeightOpen: { open: Schema.Boolean },
  Browse: {},
})
export const TypographyHeadingControl = Html.component({
  name: 'Showcase.TypographyHeadingControl',
  props: Schema.Struct({ appearance: Appearance, weightOpen: Schema.Boolean }),
  model: Schema.Void,
  message: HeadingEvents,
  events: HeadingEvents,
}).make({
  init: () => undefined,
  update: ($, message) => $.emit(message),
  view: (h) =>
    typographyHeadingFont(h, {
      ...h.props,
      onChange: (patch) => HeadingEvents.Changed({ patch }),
      onWeightOpen: (open) => HeadingEvents.WeightOpen({ open }),
      onBrowse: HeadingEvents.Browse(),
    }),
})
