import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Tabs } from '@effect-ui-visuals/fluid/tabs'
import { Breadcrumb } from '@effect-ui-visuals/fluid/breadcrumb'
import { Schema } from 'effect'
import { BreadcrumbCompoundDemo, isCompoundBreadcrumb } from './display-breadcrumb-compound'
import { Appearance } from './preferences'

const TabsMessage = UiSchema.TaggedEnum({ Selected: { value: Schema.String } })
const TabsExample = Html.component({
  name: 'Showcase.TabsExample',
  props: Schema.Struct({
    appearance: Appearance,
    kind: Schema.Literals(['basic', 'icons', 'active-label']),
  }),
  model: Schema.String,
  message: TabsMessage,
}).make({
  init: () => 'Overview',
  update: { Selected: ($, { value }) => $.set(value) },
  view: (h, value) =>
    Tabs(h, {
      key: 'project-tabs',
      ariaLabel: `Project ${h.props.kind}`,
      ...h.props.appearance,
      value,
      activeLabel: h.props.kind === 'active-label',
      onSelected: (value) => TabsMessage.Selected({ value }),
      items: ['Overview', 'Activity', 'Settings'].map((label, index) => ({
        value: label,
        label,
        ...(h.props.kind === 'basic'
          ? {}
          : {
              icon: h.svg
                .attrs({
                  width: '16',
                  height: '16',
                  viewBox: '0 0 24 24',
                  fill: 'none',
                  stroke: 'currentColor',
                  'stroke-width': '1.5',
                  'aria-hidden': 'true',
                })
                .children(
                  h.path.attr(
                    'd',
                    [
                      'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
                      'M3 12h4l3-8 4 16 3-8h4',
                      'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v3m0 14v3M2 12h3m14 0h3',
                    ][index] ?? '',
                  ),
                ),
            }),
        panel: h.p
          .class('mt-4 text-sm text-muted-foreground')
          .children(
            `${label === 'Overview' ? 'Project overview' : label === 'Activity' ? 'Recent activity' : 'Project settings'}`,
          ),
      })),
    }),
})
export const TabsDemos = Html.component({
  name: 'Showcase.TabsDemos',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.optionalKey(Schema.String) }),
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) =>
    h.div.class('space-y-9').children(
      (
        [
          { kind: 'basic', title: 'Basic' },
          { kind: 'icons', title: 'With Icons' },
          { kind: 'active-label', title: 'Active Label' },
        ] as const
      )
        .filter(({ kind }) => h.props.variant === undefined || h.props.variant === kind)
        .map(({ kind, title }) =>
          h.section.attr('data-specimen', kind).children(
            h.h2
              .attr('aria-hidden', h.props.variant === undefined ? undefined : 'true')
              .class((h.props.variant === undefined ? '' : 'sr-only ') + 'mb-4 text-sm font-medium')
              .children(title),
            TabsExample(h, { key: kind, props: { kind, appearance: h.props.appearance } }),
          ),
        ),
    ),
})
const BreadcrumbMessage = UiSchema.TaggedEnum({ Expanded: { expanded: Schema.Boolean } })
const BreadcrumbExample = Html.component({
  name: 'Showcase.BreadcrumbExample',
  props: Schema.Struct({
    appearance: Appearance,
    kind: Schema.Literals(['basic', 'long', 'collapsed', 'overflow', 'expand']),
  }),
  model: Schema.Boolean,
  message: BreadcrumbMessage,
}).make({
  init: () => false,
  update: { Expanded: ($, { expanded }) => $.set(expanded) },
  view: (h, expanded) =>
    Breadcrumb(h, {
      key: 'path',
      props: {
        id: `path-${h.props.kind}`,
        expanded,
        collapse:
          h.props.kind === 'basic' || h.props.kind === 'long'
            ? 'never'
            : h.props.kind === 'overflow'
              ? 'overflow'
              : 'always',
        ...h.props.appearance,
        ariaLabel: `${h.props.kind} project path`,
        items: (h.props.kind === 'basic'
          ? ['Home', 'Projects', 'Overview']
          : h.props.kind === 'long'
            ? ['Home', 'A very long project name that truncates to fit', 'Settings']
            : ['Home', 'Projects', 'Workspace', 'Design system', 'Components', 'Overview']
        ).map((label, i) => ({ id: `${h.props.kind}-${i}`, label })),
      },
      onEmit: {
        ExpandedChanged: ({ expanded }) => BreadcrumbMessage.Expanded({ expanded }),
        LayoutChanged: () => undefined,
        NavigateRequested: () => undefined,
      },
    }),
})
export const BreadcrumbDemos = Html.component({
  name: 'Showcase.BreadcrumbDemos',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.optionalKey(Schema.String) }),
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) =>
    isCompoundBreadcrumb(h.props.variant)
      ? BreadcrumbCompoundDemo(h, {
          props: { appearance: h.props.appearance, kind: h.props.variant },
        })
      : h.div.class('w-full min-w-0 max-w-full space-y-9').children(
          (
            [
              { kind: 'basic', title: 'Basic' },
              { kind: 'long', title: 'Long step name' },
              { kind: 'collapsed', title: 'Collapsed' },
              { kind: 'overflow', title: 'Collapse on overflow' },
              { kind: 'expand', title: 'Expand in place' },
            ] as const
          )
            .filter(({ kind }) => h.props.variant === undefined || h.props.variant === kind)
            .map(({ kind, title }) =>
              h.section.attr('data-specimen', kind).children(
                h.h2
                  .attr('aria-hidden', h.props.variant === undefined ? undefined : 'true')
                  .class(
                    (h.props.variant === undefined ? '' : 'sr-only ') + 'mb-4 text-sm font-medium',
                  )
                  .children(title),
                h.div.class(kind === 'overflow' ? 'max-w-xs' : 'max-w-xl').children(
                  BreadcrumbExample(h, {
                    key: kind,
                    props: { kind, appearance: h.props.appearance },
                  }),
                ),
              ),
            ),
        ),
})
