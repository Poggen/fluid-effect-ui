import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Banner, BannerTitle, BannerDescription } from '@effect-ui-visuals/fluid/banner'
import { Button } from '@effect-ui-visuals/fluid/button'
import {
  Card,
  CardDescription,
  CardGroup,
  CardHeader,
  CardTitle,
} from '@effect-ui-visuals/fluid/card'
import { Field, FieldDescription, FieldLabel } from '@effect-ui-visuals/fluid/field'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@effect-ui-visuals/fluid/table'
import { Tooltip } from '@effect-ui-visuals/fluid/tooltip'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const CardMessage = UiSchema.TaggedEnum({ Selected: { index: Schema.Int }, Dismissed: {} })
export const CardDemos = Html.component({
  name: 'Showcase.CardDemos',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Struct({ selectedIndex: Schema.Int, dismissed: Schema.Boolean }),
  message: CardMessage,
}).make({
  init: () => ({ selectedIndex: 0, dismissed: false }),
  update: {
    Selected: ($, { index }) => $.evolve({ selectedIndex: index }),
    Dismissed: ($) => $.evolve({ dismissed: true }),
  },
  view: (h, { selectedIndex, dismissed }) => {
    const { shape, size } = h.props.appearance
    const entries = [
      { name: 'Overview', description: 'Workspace activity' },
      { name: 'Notifications', description: 'Recent updates' },
      { name: 'Settings', description: 'Workspace preferences', disabled: true },
    ]
    return h.div.class('space-y-6').children(
      CardGroup(h, {
        count: entries.length,
        columns: 2,
        selectedIndex,
        shape,
        size,
        border: 'outlined',
        children: (group) =>
          entries.map(({ name, description, disabled }, index) =>
            Card(h, {
              group,
              index,
              label: name,
              selected: index === selectedIndex,
              disabled: disabled ?? false,
              onPress: CardMessage.Selected({ index }),
              children: (context) => [
                CardHeader(h, {
                  ...context,
                  children: [
                    CardTitle(h, { ...context, children: [name] }),
                    CardDescription(h, { ...context, children: [description] }),
                  ],
                }),
              ],
            }),
          ),
      }),
      !dismissed &&
        Card(h, {
          shape,
          size,
          dismissible: true,
          dismissLabel: 'Dismiss update',
          onDismiss: CardMessage.Dismissed(),
          children: (context) => [
            CardHeader(h, {
              ...context,
              children: [CardTitle(h, { ...context, children: ['A new version is available'] })],
            }),
          ],
        }),
    )
  },
})

export const tableDemo = <Msg>(h: Html.H<Msg>, { size, shape }: typeof Appearance.Type) => {
  const columns = ['Component', 'Status']
  const rows = [
    ['Button', 'Available'],
    ['Input', 'Available'],
    ['DataTable', 'Pending'],
  ]
  return Table(h, {
    size,
    shape,
    children: [
      h.caption.class('sr-only').children('Component availability'),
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

const BannerMessage = UiSchema.TaggedEnum({ Changed: { open: Schema.Boolean } })
export const BannerDemos = Html.component({
  name: 'Showcase.BannerDemos',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Boolean,
  message: BannerMessage,
}).make({
  init: () => true,
  update: { Changed: ($, { open }) => $.set(open) },
  view: (h, open) => {
    const { shape, size } = h.props.appearance
    return h.div.class('space-y-5').children(
      Banner(h, {
        key: 'workspace-update',
        shape,
        size,
        props: { open, status: 'info' },
        dismissible: true,
        dismissLabel: 'Dismiss workspace update',
        described: true,
        children: [
          BannerTitle(h, { children: ['A workspace update is available'] }),
          BannerDescription(h, { children: ['You can keep working while the update downloads.'] }),
        ],
        onEmit: {
          DismissRequested: () => BannerMessage.Changed({ open: false }),
          Exited: () => undefined,
        },
      }),
      Button(h, {
        variant: 'secondary',
        shape,
        buttonSize: size,
        onPress: BannerMessage.Changed({ open: true }),
        children: ['Show banner'],
      }),
    )
  },
})
