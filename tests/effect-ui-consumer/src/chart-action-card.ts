import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Button } from './vendor/effect-ui/fluid/button'
import { Card, CardAction, CardContent, CardHeader, CardTitle } from './vendor/effect-ui/fluid/card'
import { TriggerTooltip } from './vendor/effect-ui/fluid/trigger-tooltip'
import { Maximize } from './vendor/effect-ui/ramka/src'

const Message = UiSchema.TaggedEnum({ Expanded: {}, Restored: {} })

export const ChartActionCard = Html.component({
  name: 'ConsumerChartActionCard',
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => false,
  update: { Expanded: () => true, Restored: () => false },
  view: (h, open) =>
    Maximize(h, {
      key: 'maximize',
      props: {
        id: 'chart-action-card',
        label: 'Chart with action tooltips',
        open,
        motion: 'live-content',
        openLabel: 'Maximize example chart',
        closeLabel: 'Restore example chart',
      },
      onEmit: (event) => {
        if (event._tag === 'RequestedOpen') return Message.Expanded()
        if (event._tag === 'RequestedClose') return Message.Restored()
      },
      view: (parts) =>
        parts.root(h.div).children(
          parts.content(h.dialog).children(
            parts.stage(h.div).children(
              Card(h, {
                children: (context) => [
                  CardHeader(h, {
                    ...context,
                    children: [
                      CardTitle(h, { ...context, children: ['Example chart'] }),
                      CardAction(h, {
                        ...context,
                        children: [
                          TriggerTooltip(h, {
                            key: 'favourite-tooltip',
                            label: 'Add to favourites',
                            disabled: false,
                            trigger: (tip) =>
                              tip.trigger(
                                Button(h, { variant: 'tertiary', children: ['Favourite'] }),
                              ),
                          }),
                          TriggerTooltip(h, {
                            key: 'maximize-tooltip',
                            label: 'Maximize chart',
                            disabled: parts.expanded,
                            trigger: (tip) =>
                              tip.trigger(
                                parts.trigger(
                                  Button(h, {
                                    variant: 'tertiary',
                                    className: parts.expanded ? 'hidden' : '',
                                    children: ['Maximize'],
                                  }),
                                ),
                              ),
                          }),
                          TriggerTooltip(h, {
                            key: 'restore-tooltip',
                            label: 'Restore chart',
                            disabled: !parts.expanded,
                            trigger: (tip) =>
                              tip.trigger(
                                parts.close(
                                  Button(h, { variant: 'tertiary', children: ['Restore'] }),
                                ),
                              ),
                          }),
                        ],
                      }),
                    ],
                  }),
                  CardContent(h, {
                    ...context,
                    children: [
                      h.svg
                        .attrs({
                          role: 'img',
                          'aria-label': 'Example chart plot',
                          tabindex: '0',
                          viewBox: '0 0 32 12',
                          width: '112',
                        })
                        .children(
                          h.path.attrs({
                            d: 'M1 10L11 5L20 8L31 1',
                            fill: 'none',
                            stroke: 'currentColor',
                          }),
                        ),
                    ],
                  }),
                ],
              }),
            ),
          ),
        ),
    }),
})
