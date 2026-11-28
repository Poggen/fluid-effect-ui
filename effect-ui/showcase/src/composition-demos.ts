import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Field, FieldDescription, FieldLabel } from '@effect-ui-visuals/fluid/field'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableEmpty,
  TableHeader,
  TableRow,
} from '@effect-ui-visuals/fluid/table'
import { Tooltip } from '@effect-ui-visuals/fluid/tooltip'
import { Schema } from 'effect'
import { Appearance } from './preferences'

export { CardDemos } from './display-card-demos'

export const tableDemo = <Msg>(
  h: Html.H<Msg>,
  { size, shape }: typeof Appearance.Type,
  variant?: string,
) => {
  const columns = ['Name', 'Role', 'Status']
  const rows = [
    ['Alice', 'Engineer', 'Active'],
    ['Bob', 'Designer', 'Away'],
    ['Carol', 'Manager', 'Active'],
  ]
  const basic = Table(h, {
    size,
    shape,
    children: [
      h.caption.class('sr-only').children('Team members'),
      TableHeader(h, {
        children: [
          TableRow(h, {
            children: columns.map((label) => TableHead(h, { size, children: [label] })),
          }),
        ],
      }),
      TableBody(h, {
        children: rows.map((row, index) =>
          TableRow(h, {
            size,
            index,
            children: row.map((value) => TableCell(h, { size, children: [value] })),
          }),
        ),
      }),
    ],
  })
  return h.div.class('space-y-9').children(
    (variant === undefined || variant === 'basic') &&
      h.section.attr('data-specimen', 'basic').children(
        h.h2
          .attr('aria-hidden', variant === undefined ? undefined : 'true')
          .attr('aria-hidden', variant === undefined ? undefined : 'true')
          .class((variant === undefined ? '' : 'sr-only ') + 'mb-4 text-sm font-medium')
          .children('Basic'),
        basic,
      ),
    (variant === undefined || variant === 'empty') &&
      h.section.attr('data-specimen', 'empty').children(
        h.h2
          .attr('aria-hidden', variant === undefined ? undefined : 'true')
          .attr('aria-hidden', variant === undefined ? undefined : 'true')
          .class((variant === undefined ? '' : 'sr-only ') + 'mb-4 text-sm font-medium')
          .children('Empty'),
        Table(h, {
          size,
          shape,
          children: [
            TableHeader(h, {
              children: [
                TableRow(h, {
                  children: columns.map((label) => TableHead(h, { size, children: [label] })),
                }),
              ],
            }),
            TableBody(h, {
              children: [
                TableEmpty(h, {
                  columns: 3,
                  title: 'No members yet',
                  description: 'People you invite show up here.',
                  action: Button(h, {
                    shape,
                    variant: 'secondary',
                    buttonSize: 'compact',
                    children: ['Invite people'],
                  }),
                }),
              ],
            }),
          ],
        }),
      ),
  )
}

export const fieldDemo = <Msg>(h: Html.H<Msg>, { shape, size }: typeof Appearance.Type) =>
  Field(h, {
    shape,
    size,
    props: { described: true },
    view: (parts) =>
      h.div
        .class('grid max-w-sm gap-2')
        .children(
          parts.label(FieldLabel(h, { size, children: ['Workspace name'] })),
          parts
            .control(h.input)
            .attr('name', 'workspace')
            .class(
              'border-border bg-background text-foreground rounded-lg border px-3 py-2 text-sm',
            ),
          parts.description(
            FieldDescription(h, { size, children: ['Visible to other workspace members.'] }),
          ),
        ),
  })

const TooltipMessage = UiSchema.TaggedEnum({ Changed: { open: Schema.Boolean } })
export const TooltipDemos = Html.component({
  name: 'Showcase.TooltipDemos',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Boolean,
  message: TooltipMessage,
}).make({
  init: () => false,
  update: { Changed: ($, { open }) => $.set(open) },
  view: (h, open) =>
    Tooltip(h, {
      key: 'save-help',
      props: { open, describesTrigger: true },
      shape: h.props.appearance.shape,
      label: 'Save your workspace settings',
      shortcut: '⌘S',
      onEmit: {
        RequestedOpen: () => TooltipMessage.Changed({ open: true }),
        RequestedClose: () => TooltipMessage.Changed({ open: false }),
      },
      trigger: (parts) =>
        parts.trigger(
          Button(h, {
            shape: h.props.appearance.shape,
            buttonSize: h.props.appearance.size,
            variant: 'secondary',
            children: ['Save'],
          }),
        ),
    }),
})

export { BannerDemos } from './display-banner-demos'
