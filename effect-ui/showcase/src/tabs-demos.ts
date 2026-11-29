import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Tabs } from '@effect-ui-visuals/fluid/tabs'
import { Schema } from 'effect'
import { Appearance } from './preferences'
import { tabsDemoIcon } from './tabs-demo-icons'

const TabsMessage = UiSchema.TaggedEnum({ Selected: { value: Schema.String } })
const docsTabs = ['Teamspaces', 'Recents', 'Favorites', 'Shared'] as const
const galleryTabs = ['Home', 'Chat', 'Inbox'] as const
export const TabsExample = Html.component({
  name: 'Showcase.TabsExample',
  props: Schema.Struct({
    appearance: Appearance,
    kind: Schema.Literals(['basic', 'icons', 'active-label', 'gallery']),
  }),
  model: Schema.String,
  message: TabsMessage,
}).make({
  init: ({ props }) => (props.kind === 'gallery' ? galleryTabs[0] : docsTabs[0]),
  update: { Selected: ($, { value }) => $.set(value) },
  view: (h, value) => {
    const { appearance, kind } = h.props
    const gallery = kind === 'gallery'
    return h.div.class(gallery ? 'mx-auto w-fit max-w-full' : 'w-full min-w-0').children(
      Tabs(h, {
        key: 'navigation',
        ariaLabel: gallery ? 'Navigation' : 'Workspace',
        ...appearance,
        value,
        activeLabel: gallery || kind === 'active-label',
        onSelected: (value) => TabsMessage.Selected({ value }),
        items: (gallery ? galleryTabs : docsTabs).map((label) => ({
          value: label,
          label,
          ...(kind === 'basic' ? {} : { icon: tabsDemoIcon(h, label) }),
          ...(gallery
            ? {}
            : {
                panel: h.p
                  .class('mt-4 px-3 text-site-body text-muted-foreground')
                  .children(`${label} content goes here.`),
              }),
        })),
      }),
    )
  },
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
    h.props.variant === 'gallery'
      ? TabsExample(h, {
          key: 'gallery',
          props: { kind: 'gallery', appearance: h.props.appearance },
        })
      : h.div.class('w-full min-w-0 space-y-9').children(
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
                  .class(
                    (h.props.variant === undefined ? '' : 'sr-only ') + 'mb-4 text-sm font-medium',
                  )
                  .children(title),
                TabsExample(h, { key: kind, props: { kind, appearance: h.props.appearance } }),
              ),
            ),
        ),
})
