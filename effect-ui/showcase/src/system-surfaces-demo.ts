/* @license Adapted from Fluid Functionalism 1f716642. MIT, copyright 2026 Micka Touillaud. */
import { UiSchema, type View } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { CodeBlock } from '@effect-ui-visuals/fluid/code-block'
import { Elevated } from '@effect-ui-visuals/fluid/elevated'
import { Select } from '@effect-ui-visuals/fluid/select'
import { Slider } from '@effect-ui-visuals/fluid/slider'
import { Tabs } from '@effect-ui-visuals/fluid/tabs'
import { Textarea } from '@effect-ui-visuals/fluid/textarea'
import { Schema } from 'effect'
import { shapeMap } from '../../fluid/lib/shape'
import { surfaceClasses } from '../../fluid/lib/surface-classes'
import { ColorPickerDemo } from './color-picker-demo'
import { Appearance } from './preferences'

const Variant = Schema.Literals([
  'problem',
  'tokens',
  'substrate',
  'elevated',
  'stack',
  'invite',
  'color',
])
const codes: Record<typeof Variant.Type, string> = {
  problem: "h.div.class('bg-surface-5').children(dialogContent, dropdownContent)",
  tokens:
    'surfaceClasses(3) // background and shadow for level 3\nsurfaceClasses(3, 1) // background at level 3, shadow at level 1',
  substrate:
    'Elevated(h, { surface: 1, offset: 4, children: (presentation) => [Select(h, { ...presentation, ...roles })] })',
  elevated:
    'Elevated(h, { surface: 1, offset: 2, children: (surface) => [Elevated(h, { ...surface, offset: 2, children })] })',
  stack:
    'Slider(h, { key: "surfaces", value: [low, high], min: 1, max: 8, step: 1, showSteps: true, onMoved })',
  invite:
    'Elevated(h, { surface: 1, offset: 4, children: (surface) => [Select(h, { ...surface, ...rolePicker })] })',
  color:
    'ColorPicker(h, { key, props: { id, value, format }, onEmit: { ChangeRequested, FormatChangeRequested } })',
}
const levels = [1, 2, 3, 4, 5, 6, 7, 8]
const roles = [
  {
    value: 'owner',
    label: 'Workspace owner',
    description: 'Can change workspace settings and invite new members',
  },
  {
    value: 'member',
    label: 'Member',
    description: 'Can’t change workspace settings or invite new members',
  },
  {
    value: 'restricted',
    label: 'Restricted member',
    description: 'Can only see and edit content they created',
  },
]
const Message = UiSchema.TaggedEnum({
  Selected: { value: Schema.String },
  RangeChanged: { low: Schema.Int, high: Schema.Int },
  Opened: { surface: Schema.NullOr(Schema.Number) },
  RoleSelected: { value: Schema.String },
  Edited: { email: Schema.String },
})

export const SurfaceSpecimen = Html.component({
  name: 'Showcase.SurfaceSpecimen',
  props: Schema.Struct({ appearance: Appearance, variant: Variant, label: Schema.String }),
  model: Schema.Struct({
    tab: Schema.String,
    low: Schema.Int,
    high: Schema.Int,
    open: Schema.NullOr(Schema.Number),
    role: Schema.String,
    email: Schema.String,
  }),
  message: Message,
  restore: false,
}).make({
  init: () => ({ tab: 'Preview', low: 1, high: 4, open: null, role: 'member', email: '' }),
  update: {
    Selected: ($, { value }) => $.evolve({ tab: value }),
    RangeChanged: ($, { low, high }) => $.evolve({ low, high }),
    Opened: ($, { surface }) => $.evolve({ open: surface }),
    RoleSelected: ($, { value }) => $.evolve({ role: value, open: null }),
    Edited: ($, { email }) => $.evolve({ email }),
  },
  view: (h, model) => {
    const { variant, label, appearance } = h.props
    const { shape, size } = appearance
    const panel = shapeMap[shape].container
    const rolePicker = (surface: number, ariaLabel: string) =>
      Select(h, {
        key: `role-${surface}`,
        ariaLabel,
        shape,
        size,
        surface,
        triggerClassName: 'w-full',
        props: {
          items: roles,
          open: model.open === surface,
          value: model.role,
          side: 'bottom',
          align: 'start',
        },
        onEmit: {
          Settled: () => undefined,
          RequestedOpen: () => Message.Opened({ surface }),
          RequestedClose: () => Message.Opened({ surface: null }),
          Picked: ({ value }) =>
            typeof value === 'string' ? Message.RoleSelected({ value }) : undefined,
        },
      })
    const nested = (surface: number, last: number) => {
      const layer = (current: number): View.Content<typeof Message.Type> => {
        const inner = current === last
        return Elevated(h, {
          shape,
          size,
          surface: current - 1,
          offset: 1,
          className: `relative flex items-center justify-center ${panel} ${inner ? 'size-20 sm:size-24' : 'p-2 sm:p-6'}`,
          children: () => [
            h.span
              .class(
                'pointer-events-none absolute top-0.5 left-1.5 text-[10px] text-muted-foreground',
              )
              .children(`surface-${current}`),
            inner ? null : layer(current + 1),
          ],
        })
      }
      return layer(surface)
    }
    const invite = (flat: boolean) =>
      Elevated(h, {
        shape,
        size,
        surface: 1,
        offset: 4,
        className: `${panel} relative flex w-full max-w-[320px] flex-col gap-5 p-5 sm:p-6`,
        children: ({ surface }) => [
          h.div
            .class('flex items-center gap-3')
            .children(
              h.span
                .class(
                  'flex size-7 shrink-0 items-center justify-center rounded-full bg-foreground text-background text-site-caption',
                )
                .children('M'),
              h.span.class('text-site-title text-foreground').children('Invite to your workspace'),
            ),
          Textarea(h, {
            id: `invite-email-${variant}`,
            ariaLabel: 'Email',
            value: model.email,
            placeholder: 'email@gmail.com, email2@gmail.com…',
            shape,
            size,
            onUpdate: ({ value }) => Message.Edited({ email: value }),
          }),
          h.div
            .class('flex flex-col gap-2')
            .children(
              h.span.class('text-site-body').children('Select role'),
              rolePicker(
                flat ? surface - 2 : surface,
                flat ? 'Role on a flat surface' : 'Role on an elevated surface',
              ),
              flat &&
                h.ul
                  .class(
                    `flex flex-col gap-2 p-2 text-site-caption ${panel} ${surfaceClasses(surface)}`,
                  )
                  .children(
                    roles.map(({ value, label, description }) =>
                      h.li
                        .key(value)
                        .class('px-2 py-1')
                        .children(
                          h.span.class('block font-semibold').children(label),
                          h.span.class('text-muted-foreground').children(description),
                        ),
                    ),
                  ),
            ),
          h.div.class('flex justify-end gap-2').children(
            Button(h, {
              variant: 'tertiary',
              buttonSize: size,
              shape,
              onPress: Message.Edited({ email: '' }),
              children: ['Cancel'],
            }),
            Button(h, { buttonSize: size, shape, disabled: true, children: ['Send invites'] }),
          ),
        ],
      })
    const preview = () => {
      switch (variant) {
        case 'problem':
          return invite(true)
        case 'invite':
          return invite(false)
        case 'tokens':
          return h.div.class('flex w-full flex-col gap-4').children(
            ['Dark', 'Light'].map((mode) =>
              h.div
                .key(mode)
                .class(`${mode.toLowerCase()} min-w-0`)
                .children(
                  h.p.class('text-site-caption text-muted-foreground').children(mode),
                  h.div.class(`overflow-x-auto bg-background p-4 ${panel}`).children(
                    h.div.class('flex w-max gap-3').children(
                      levels.map((level) =>
                        h.div
                          .key(String(level))
                          .class('flex flex-col items-center gap-2')
                          .children(
                            h.div
                              .class(`size-14 ${panel} ${surfaceClasses(level)}`)
                              .attr('aria-hidden', 'true'),
                            h.span
                              .class('font-mono text-[11px] text-muted-foreground')
                              .children(String(level)),
                          ),
                      ),
                    ),
                  ),
                ),
            ),
          )
        case 'substrate':
          return h.div.class('grid w-full gap-3 sm:grid-cols-3').children(
            [1, 3, 5].map((surface, index) =>
              Elevated(h, {
                shape,
                size,
                surface: 1,
                offset: surface - 1,
                className: `${panel} flex flex-col gap-3 p-4`,
                children: (presentation) => [
                  h.span
                    .class('text-site-caption text-muted-foreground')
                    .children(`${['Page', 'Popover', 'Dialog'][index]} · surface-${surface}`),
                  rolePicker(presentation.surface, `Role on surface ${surface}`),
                ],
              }),
            ),
          )
        case 'elevated':
          return Elevated(h, {
            shape,
            size,
            surface: 1,
            offset: 0,
            className: `${panel} w-full max-w-[480px] space-y-3 p-5`,
            children: (page) => [
              h.span.class('text-site-caption text-muted-foreground').children('Page'),
              Elevated(h, {
                ...page,
                offset: 2,
                className: `${panel} space-y-3 p-5`,
                children: (card) => [
                  h.span.class('text-site-caption text-muted-foreground').children('Card'),
                  Elevated(h, {
                    ...card,
                    offset: 2,
                    className: `${panel} space-y-3 p-5`,
                    children: (popover) => [
                      h.span.class('text-site-caption text-muted-foreground').children('Popover'),
                      Elevated(h, {
                        ...popover,
                        offset: 2,
                        className: `${panel} p-5`,
                        children: () => [
                          h.span.class('text-site-caption text-muted-foreground').children('Menu'),
                        ],
                      }),
                    ],
                  }),
                ],
              }),
            ],
          })
        case 'stack':
          return h.div.class('flex w-full max-w-[520px] flex-col gap-6').children(
            h.div
              .class('relative grid justify-items-center')
              .children(
                h.div
                  .attr('aria-hidden', 'true')
                  .class('invisible pointer-events-none')
                  .children(nested(1, 8)),
                h.div
                  .attr('aria-label', 'Visible surface layers')
                  .class('absolute inset-0 grid place-items-center')
                  .children(nested(model.low, model.high)),
              ),
            Slider(h, {
              key: 'surfaces',
              label: 'Surface levels',
              thumbLabels: ['Lowest surface', 'Highest surface'],
              value: [model.low, model.high],
              min: 1,
              max: 8,
              step: 1,
              showSteps: true,
              shape,
              onMoved: (value) => {
                const [low, high] = typeof value === 'number' ? [value, value] : value
                return Message.RangeChanged({ low: low ?? model.low, high: high ?? model.high })
              },
            }),
          )
        case 'color':
          return ColorPickerDemo(h, {
            key: 'surface-picker',
            props: { appearance, variant: 'default' },
          })
      }
    }
    return h.div
      .attr('data-surface-specimen', variant)
      .class(`overflow-hidden border border-border ${panel}`)
      .children(
        Tabs(h, {
          key: 'surface-view',
          ariaLabel: `${label} view`,
          value: model.tab,
          shape,
          size,
          onSelected: (value) => Message.Selected({ value }),
          className: 'border-b border-border px-3 py-3',
          items: [
            {
              value: 'Preview',
              label: 'Preview',
              panel: h.div
                .class('dark flex min-w-0 justify-center bg-background p-4 sm:p-6')
                .children(preview()),
            },
            {
              value: 'Code',
              label: 'Code',
              panel: CodeBlock(h, {
                id: `surfaces-${variant}-code`,
                code: codes[variant],
                language: 'typescript',
                label: `${label} example source`,
                hideHeader: true,
                shape,
                size,
              }),
            },
          ],
        }),
      )
  },
})
