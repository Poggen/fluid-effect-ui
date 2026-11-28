import { Elevated } from '@effect-ui-visuals/fluid/elevated'
/* @license Adapted from Fluid Functionalism cc276ca0. MIT, copyright 2026 Micka Touillaud. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Input } from '@effect-ui-visuals/fluid/input'
import { Tabs } from '@effect-ui-visuals/fluid/tabs'
import { Schema } from 'effect'
import { typeStyles, typeClasses } from '../../fluid/lib/type-scale'
import { sizeMap } from '../../fluid/lib/size'
import { MenuDemos } from './control-demos'
import { DialogDemos } from './overlay-demos'
import { ScrollAreaDemos } from './table-demos'
import { Appearance } from './preferences'
import type { SystemDoc } from './system-docs'

const roles = [
  { role: 'display', use: 'Page titles', weight: 'bold' },
  { role: 'title', use: 'Section titles', weight: 'semibold' },
  { role: 'subtitle', use: 'Sub-headings and card titles', weight: 'semibold' },
  { role: 'body', use: 'Labels, menu items, and paragraphs', weight: 'normal' },
  { role: 'caption', use: 'Descriptions and meta rows', weight: 'normal' },
] as const
const gaps = [
  ['Above display and title', 24, 16],
  ['Above subtitle', 20, 12],
  ['Below display, title, and subtitle', 8, 4],
  ['Between body blocks', 12, 8],
  ['Above caption', 8, 4],
  ['Between list items', 4, 4],
  ['Around a divider', 24, 16],
] as const

const table = <Msg>(
  h: Html.H<Msg>,
  label: string,
  headers: readonly string[],
  rows: readonly (readonly string[])[],
) =>
  h.div
    .attr('role', 'region')
    .attr('aria-label', label)
    .attr('tabindex', '0')
    .class('size-full rounded-[inherit] overflow-x-auto scroll-fade-x')
    .children(
      h.table
        .class(
          'w-full border-collapse text-site-body tabular-nums [&_th:first-child]:pl-0 [&_td:first-child]:pl-0',
        )
        .children(
          h.thead.children(
            h.tr.children(
              headers.map((header) =>
                h.th
                  .attr('scope', 'col')
                  .class('px-3 py-2 text-left text-foreground')
                  .children(header),
              ),
            ),
          ),
          h.tbody.children(
            rows.map((row) =>
              h.tr.children(
                row.map((cell) => h.td.class('px-3 py-2 text-muted-foreground').children(cell)),
              ),
            ),
          ),
        ),
    )

export const systemSupplement = <Msg>(
  h: Html.H<Msg>,
  slug: SystemDoc,
  title: string,
  appearance: typeof Appearance.Type,
) => {
  if (slug === 'typography' && title === 'The scale')
    return h.div.children(
      table(
        h,
        'Typography scale table',
        ['Role', 'Specimen', 'Default', 'Compact', 'Weight'],
        roles.map(({ role, use, weight }) => [
          role,
          use,
          `${typeStyles[role].default.size} / ${typeStyles[role].default.leading}px`,
          `${typeStyles[role].compact.size} / ${typeStyles[role].compact.leading}px`,
          weight,
        ]),
      ),
      h.div
        .class('flex flex-col gap-4 py-6')
        .attr('aria-label', 'Typography specimens')
        .children(
          roles.map(({ role, use }) => h.p.class(typeClasses[appearance.size][role]).children(use)),
        ),
    )
  if (slug === 'typography' && title === 'Spacing')
    return table(
      h,
      'Typography spacing',
      ['Space', 'Default', 'Compact'],
      gaps.map(([label, normal, compact]) => [label, `${normal}px`, `${compact}px`]),
    )
  if (slug === 'sizes' && title === 'Token reference')
    return table(
      h,
      'Size tokens',
      ['Token', 'Default', 'Compact'],
      [
        [
          'Control height',
          String(sizeMap.default.controlHeight),
          String(sizeMap.compact.controlHeight),
        ],
        ['Icon', String(sizeMap.default.icon), String(sizeMap.compact.icon)],
        ...Object.entries(typeStyles).map(([role, value]) => [
          role,
          `${value.default.size}/${value.default.leading}`,
          `${value.compact.size}/${value.compact.leading}`,
        ]),
      ],
    )
  return undefined
}

const ToolbarMessage = UiSchema.TaggedEnum({
  Changed: { value: Schema.String },
  Selected: { value: Schema.String },
  Toggled: {},
})
const Toolbars = Html.component({
  name: 'Showcase.SystemToolbars',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Struct({ value: Schema.String, tab: Schema.String, compact: Schema.Boolean }),
  message: ToolbarMessage,
}).make({
  init: () => ({ value: '', tab: 'Table', compact: true }),
  update: {
    Changed: ($, { value }) => $.evolve({ value }),
    Selected: ($, { value }) => $.evolve({ tab: value }),
    Toggled: ($) => $.evolve({ compact: !$.model.compact }),
  },
  view: (h, model) =>
    h.div.children(
      (['default', 'compact', model.compact ? 'compact' : 'default'] as const).map((size, index) =>
        h.div
          .key(String(index))
          .class('flex flex-wrap items-center gap-3 py-4')
          .children(
            h.strong
              .class('basis-full')
              .children(
                `${index === 2 ? 'Region · ' : ''}${size} · ${sizeMap[size].controlHeight}px`,
              ),
            Input(h, {
              id: `system-size-input-${index}`,
              ariaLabel: `${index === 2 ? 'region' : size} project search`,
              size,
              shape: h.props.appearance.shape,
              value: model.value,
              onUpdate: ({ value }) => ToolbarMessage.Changed({ value }),
            }),
            Tabs(h, {
              key: `size-tabs-${index}`,
              ariaLabel: `${index === 2 ? 'Region' : size} view`,
              size,
              shape: h.props.appearance.shape,
              value: model.tab,
              onSelected: (value) => ToolbarMessage.Selected({ value }),
              items: [
                { value: 'Table', label: 'Table' },
                { value: 'Board', label: 'Board' },
              ],
            }),
            Button(h, { buttonSize: size, shape: h.props.appearance.shape, children: ['New'] }),
          ),
      ),
      Button(h, {
        variant: 'secondary',
        buttonSize: h.props.appearance.size,
        shape: h.props.appearance.shape,
        children: [`Switch region to ${model.compact ? 'default' : 'compact'}`],
        onPress: ToolbarMessage.Toggled(),
      }),
    ),
})

const revealSpecimen = <Msg>(h: Html.H<Msg>) =>
  h.div
    .class('reveal-product')
    .children(
      h.header.children(
        h.h2.class('text-site-title text-foreground leading-none').children('Tidepool'),
        h.p.children('Inbox · Assigned to me · Snoozed · Done'),
      ),
      h.section.children(
        h.h3.class('text-site-title text-foreground leading-none').children('Your inbox'),
        h.div
          .class('reveal-swap reveal-items')
          .children(
            [
              'Invoice 2041 is missing the VAT line',
              'Can we move the onboarding call?',
              'Card ending 4242 expires in May',
              'Love the new export, one question',
              'SSO for the second workspace?',
            ].map((subject) =>
              h.article
                .class('flex flex-col gap-1.5')
                .children(
                  h.h3.class('text-site-title text-foreground leading-none').children(subject),
                  h.p.children('Ready to reply'),
                ),
            ),
          ),
      ),
    )

export const systemDemo = <Msg>(
  h: Html.H<Msg>,
  slug: SystemDoc,
  appearance: typeof Appearance.Type,
) => {
  const content = () => {
    switch (slug) {
      case 'fluid-hover':
        return MenuDemos(h, { key: 'system-hover-native', props: { kind: 'dropdown', appearance } })
      case 'motion':
        return DialogDemos(h, { key: 'system-motion-native', props: { appearance } })
      case 'scrollbars':
        return ScrollAreaDemos(h, { key: 'system-scrollbars-native', props: { appearance } })
      case 'sizes':
        return Toolbars(h, { key: 'system-sizes-native', props: { appearance } })
      case 'reveal':
        return revealSpecimen(h)
      case 'surfaces':
        return Elevated(h, {
          ...appearance,
          offset: 2,
          shadowLevel: 1,
          className: 'm-4 rounded-md p-4',
          children: (surface) => [
            h.p.class('mb-3 text-site-caption').children('Surface 3 · Shadow 1'),
            Elevated(h, {
              ...surface,
              offset: 2,
              className: 'rounded-md p-4',
              children: () => [h.p.class('text-site-caption').children('Surface 5 · Shadow 5')],
            }),
          ],
        })
      case 'skill':
      case 'typography':
        return undefined
    }
  }
  if (slug === 'skill' || slug === 'typography') return undefined
  return h.section
    .attr('aria-label', 'Native Effect UI demonstration')
    .class('flex flex-col gap-4 pt-6')
    .children(
      h.h2
        .class('text-site-title text-foreground leading-none')
        .children('Native Effect UI demonstration'),
      h.div
        .class(
          'relative isolate flex flex-col gap-0 w-full border border-border/60 px-4 py-12 sm:px-8 not-typeset',
        )
        .children(content()),
    )
}
