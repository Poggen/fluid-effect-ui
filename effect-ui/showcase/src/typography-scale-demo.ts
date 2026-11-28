/* @license Adapted from Fluid Functionalism 1f716642. MIT, copyright 2026 Micka Touillaud. */
import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { ScrollArea } from '@effect-ui-visuals/fluid/scroll-area'
import { Schema } from 'effect'
import { fontWeights } from '../../fluid/lib/font-weight'
import { shapeMap } from '../../fluid/lib/shape'
import { typeClass, typeStyles } from '../../fluid/lib/type-scale'
import { Appearance } from './preferences'
import { ObserveScale, ScaleReading } from './typography-geometry'

const specimen = [
  { role: 'display', name: 'Display', sample: 'Page titles', weight: 'bold', muted: false },
  { role: 'title', name: 'Title', sample: 'Section titles', weight: 'semibold', muted: false },
  {
    role: 'subtitle',
    name: 'Subtitle',
    sample: 'Sub-headings and card titles',
    weight: 'semibold',
    muted: false,
  },
  {
    role: 'body',
    name: 'Body',
    sample: 'Labels, menu items, and paragraphs',
    weight: 'normal',
    muted: true,
  },
  {
    role: 'caption',
    name: 'Caption',
    sample: 'Descriptions and meta rows',
    weight: 'normal',
    muted: true,
  },
] as const

const ScaleMessage = UiSchema.TaggedEnum({ Measured: { rows: Schema.Array(ScaleReading) } })
export const TypographyScale = Html.component({
  name: 'Showcase.TypographyScale',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Array(ScaleReading),
  message: ScaleMessage,
  restore: false,
}).make({
  init: () => [],
  update: ($, { rows }) => $.set(rows),
  view: (h, rows) => {
    const { appearance } = h.props
    const { size, shape, font, family, weight, fontStyle } = appearance
    const cols = 'grid grid-cols-[80px_minmax(0,1fr)_64px_72px_56px] items-center gap-x-4 px-5'
    const number = 'font-mono text-site-caption tabular-nums'
    return ScrollArea(h, {
      key: 'typography-scale',
      orientation: 'horizontal',
      shape,
      viewportClassName: 'scroll-fade-x',
      className: 'not-typeset w-full border border-border/60 ' + shapeMap[shape].container,
      ariaLabel: 'Typography scale table',
      children: [
        h.div
          .attr('role', 'table')
          .class('min-w-[560px]')
          .onMount(
            ObserveScale({ appearanceKey: [size, font, family, weight, fontStyle].join(':') }).pipe(
              Mount.map((rows) => ScaleMessage.Measured({ rows })),
            ),
          )
          .children(
            h.div
              .attr('role', 'row')
              .class(
                cols + ' border-b border-border/60 py-2.5 text-site-caption text-muted-foreground',
              )
              .children(
                ['Style', 'Sample', 'Font size', 'Line height', 'Weight'].map((label) =>
                  h.span.attr('role', 'columnheader').children(label),
                ),
              ),
            specimen.map(({ role, name, sample, weight, muted }) => {
              const axes = fontWeights[weight]
              const current = rows.find((row) => row.role === role)
              const metrics = current ?? {
                ...typeStyles[role][size],
                wght: /'wght' (\d+)/.exec(axes)?.[1] ?? '400',
                opsz: /'opsz' (\d+)/.exec(axes)?.[1] ?? 'auto',
              }
              const heading = role === 'display' || role === 'title' || role === 'subtitle'
              const roleClass =
                role === 'display'
                  ? 'text-site-display'
                  : role === 'title'
                    ? 'text-site-title'
                    : 'text-site-subtitle'
              const sampleBuilder = heading ? h.h3 : h.span
              return h.div
                .key(role)
                .attr('role', 'row')
                .class(cols + ' border-b border-border/40 py-4 last:border-b-0')
                .children(
                  h.span
                    .attr('role', 'rowheader')
                    .class('text-site-body text-foreground')
                    .style({ fontVariationSettings: fontWeights.semibold })
                    .children(name),
                  h.span.attr('role', 'cell').children(
                    sampleBuilder
                      .attr('data-scale-role', role)
                      .class(
                        'm-0 min-w-0 truncate ' +
                          (heading ? roleClass : typeClass(role, size)) +
                          ' ' +
                          (muted ? 'text-muted-foreground' : 'text-foreground'),
                      )
                      .style({
                        fontVariationSettings:
                          heading && font !== 'inter' ? 'normal' : fontWeights[weight],
                      })
                      .children(sample),
                  ),
                  h.span
                    .attr('role', 'cell')
                    .class(number + ' text-foreground')
                    .children(`${metrics.size}px`),
                  h.span
                    .attr('role', 'cell')
                    .class(number + ' text-foreground')
                    .children(`${metrics.leading}px`),
                  h.span
                    .attr('role', 'cell')
                    .class(number + ' flex flex-col items-start')
                    .children(
                      h.span.class('text-foreground').children(metrics.wght),
                      h.span.class('text-muted-foreground').children('opsz ' + metrics.opsz),
                    ),
                )
            }),
          ),
      ],
    })
  },
})
