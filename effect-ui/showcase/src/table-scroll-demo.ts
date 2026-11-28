import { Html } from '@effect/ui/html'
import { ScrollArea } from '@effect-ui-visuals/fluid/scroll-area'
import { Schema } from 'effect'
import { Appearance } from './preferences'

export const ScrollAreaDemos = Html.component({
  name: 'Showcase.ScrollAreaDemos',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) =>
    ScrollArea(h, {
      key: 'scrolling-projects',
      ariaLabel: 'Projects',
      shape: h.props.appearance.shape,
      fade: true,
      dividers: true,
      className: 'h-64 max-w-sm border border-border',
      children: [
        h.ul.class('divide-y divide-border').children(
          Array.from({ length: 25 }, (_, index) =>
            h.li
              .key(String(index))
              .class('px-4 py-3 text-sm')
              .children('Project ' + (index + 1)),
          ),
        ),
      ],
    }),
})
