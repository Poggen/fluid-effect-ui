import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Breadcrumb } from '@effect-ui-visuals/fluid/breadcrumb'
import { Schema } from 'effect'
import { breadcrumbCompoundDemo, isCompoundBreadcrumb } from './display-breadcrumb-compound'
import { BreadcrumbMenuDemo, isBreadcrumbMenuDemo } from './breadcrumb-menu-demos'
import { Appearance } from './preferences'

const BreadcrumbMessage = UiSchema.TaggedEnum({ Expanded: { expanded: Schema.Boolean } })
const BreadcrumbExample = Html.component({
  name: 'Showcase.BreadcrumbExample',
  props: Schema.Struct({
    appearance: Appearance,
    kind: Schema.Literals(['basic', 'long', 'expand']),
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
        collapse: h.props.kind === 'expand' ? 'always' : 'never',
        ...h.props.appearance,
        ariaLabel: `${h.props.kind} project path`,
        items: (h.props.kind === 'basic'
          ? ['Home', 'Docs', 'Breadcrumb']
          : h.props.kind === 'long'
            ? ['Home', 'Quarterly revenue by region and product line, 2026', 'Summary']
            : ['Home', 'Documentation', 'Building blocks', 'Navigation', 'Components', 'Breadcrumb']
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
    isBreadcrumbMenuDemo(h.props.variant)
      ? BreadcrumbMenuDemo(h, {
          props: { appearance: h.props.appearance, kind: h.props.variant },
        })
      : isCompoundBreadcrumb(h.props.variant)
        ? breadcrumbCompoundDemo(h, h.props.appearance, h.props.variant)
        : h.div.class('w-full min-w-0 max-w-full space-y-9').children(
            (
              [
                { kind: 'basic', title: 'Basic' },
                { kind: 'long', title: 'Long step name' },
                { kind: 'expand', title: 'Expand in place' },
              ] as const
            )
              .filter(({ kind }) => h.props.variant === undefined || h.props.variant === kind)
              .map(({ kind, title }) =>
                h.section.attr('data-specimen', kind).children(
                  h.h2
                    .attr('aria-hidden', h.props.variant === undefined ? undefined : 'true')
                    .class(
                      (h.props.variant === undefined ? '' : 'sr-only ') +
                        'mb-4 text-sm font-medium',
                    )
                    .children(title),
                  h.div.class('max-w-xl').children(
                    BreadcrumbExample(h, {
                      key: kind,
                      props: { kind, appearance: h.props.appearance },
                    }),
                  ),
                ),
              ),
          ),
})
