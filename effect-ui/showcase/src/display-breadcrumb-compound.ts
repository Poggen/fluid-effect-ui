import { UiSchema, type View } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Dropdown } from '@effect-ui-visuals/fluid/dropdown'
import {
  BreadcrumbButton,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
} from '@effect-ui-visuals/fluid/breadcrumb'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const Kind = Schema.Literals(['icons', 'dropdown', 'click', 'separator', 'links'])
export const isCompoundBreadcrumb = Schema.is(Kind)
const Message = UiSchema.TaggedEnum({
  Opened: { open: Schema.Boolean },
  Selected: { value: Schema.String },
})
const sections = [
  { value: 'overview', label: 'Overview' },
  { value: 'analytics', label: 'Analytics' },
  { value: 'settings', label: 'Settings' },
]
const icon = <Msg>(h: Html.H<Msg>, d: string) =>
  h.svg
    .attrs({
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      stroke: 'currentColor',
      'stroke-width': '1.5',
      fill: 'none',
      'aria-hidden': 'true',
    })
    .children(h.path.attr('d', d))
export const BreadcrumbCompoundDemo = Html.component({
  name: 'Showcase.BreadcrumbCompoundDemo',
  props: Schema.Struct({ appearance: Appearance, kind: Kind }),
  model: Schema.Struct({ open: Schema.Boolean, selected: Schema.String }),
  message: Message,
}).make({
  init: () => ({ open: false, selected: 'overview' }),
  update: {
    Opened: ($, { open }) => $.evolve({ open }),
    Selected: ($, { value }) => $.evolve({ selected: value, open: false }),
  },
  view: (h, { open, selected }) => {
    const { appearance, kind } = h.props
    const prefix = `compound-${kind}`
    const selectedLabel = sections.find(({ value }) => value === selected)?.label ?? 'Overview'
    const common = { ...appearance, ...(kind === 'separator' ? { separator: '/' } : {}) }
    const hasMenu = kind === 'dropdown' || kind === 'click'
    const first = BreadcrumbLink(h, {
      ...common,
      id: `${prefix}-home`,
      label: 'Home',
      href: '/components/breadcrumb',
      ...(kind === 'icons'
        ? { children: [icon(h, 'm3 10 9-7 9 7v11h-6v-7H9v7H3z'), h.span.children('Home')] }
        : {}),
    })
    const last = BreadcrumbPage(h, {
      ...common,
      id: `${prefix}-current`,
      label: selectedLabel,
      ...(kind === 'icons'
        ? {
            children: [
              icon(h, 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z'),
              h.span.class('min-w-0 truncate').children(selectedLabel),
            ],
          }
        : {}),
    })
    const wrap = <R>(middle: View.Content<typeof Message.Type, R>) =>
      h.nav
        .attrs({ 'aria-label': `${kind} breadcrumb` })
        .class('min-w-0 w-full')
        .children(
          BreadcrumbList(h, {
            ...appearance,
            children: [
              BreadcrumbItem(h, { children: [first] }),
              BreadcrumbItem(h, { children: [middle] }),
              BreadcrumbItem(h, { children: [last] }),
            ],
          }),
        )
    return hasMenu
      ? wrap(
          Dropdown(h, {
            ariaLabel: 'Project sections',
            trigger: 'Projects',
            renderTrigger: (parts) =>
              parts.trigger({
                element: BreadcrumbButton(h, {
                  ...common,
                  id: `${prefix}-sections`,
                  label: 'Projects',
                  open,
                }),
              }),
            ...appearance,
            key: 'sections',
            props: {
              open,
              items: sections,
              modal: false,
              openOnHover: kind === 'dropdown',
              sideOffset: 4,
            },
            onEmit: {
              RequestedOpen: () => Message.Opened({ open: true }),
              RequestedClose: () => Message.Opened({ open: false }),
              Picked: ({ value }) => Message.Selected({ value }),
              Highlighted: () => undefined,
              RequestedQuery: () => undefined,
              Settled: () => undefined,
            },
          }),
        )
      : wrap(
          BreadcrumbLink(h, {
            ...common,
            id: `${prefix}-projects`,
            label: 'Projects',
            href: '/components/breadcrumb',
            ...(kind === 'icons'
              ? { children: [icon(h, 'M3 7h7l2-3h9v17H3z'), h.span.children('Projects')] }
              : {}),
          }),
        )
  },
})
