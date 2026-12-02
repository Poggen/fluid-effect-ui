/* @license Derived from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { Command, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Banner, BannerDescription, BannerTitle } from '@effect-ui-visuals/fluid/banner'
import { Card, CardHeader, CardTitle, CardDescription } from '@effect-ui-visuals/fluid/card'
import { Effect, Schema } from 'effect'
import { Appearance } from './preferences'

const Message = UiSchema.TaggedEnum({
  RemoveCallout: { id: Schema.Natural },
  CloseBanner: { id: Schema.Natural },
  Restocked: {},
  Fan: { open: Schema.Boolean },
})
const restock = Command.make('Showcase.SidebarRestock', { args: {}, mode: 'switch' }, () =>
  Effect.sleep('1600 millis').pipe(Effect.as(Message.Restocked())),
)
const callouts = [
  { id: 0, title: 'Aurora 2 is here', detail: 'Longer context, faster agents' },
  { id: 1, title: 'A faster workspace', detail: 'Fewer steps from thread to answer' },
  { id: 2, title: 'Meet the new agents', detail: 'Put repeatable work on autopilot' },
]

export const SidebarCallouts = Html.component({
  name: 'Showcase.SidebarCallouts',
  props: Schema.Struct({ variant: Schema.String, appearance: Appearance }),
  model: Schema.Struct({
    callouts: Schema.Array(Schema.Natural),
    dismissing: Schema.Array(Schema.Natural),
    fan: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: () => ({ callouts: callouts.map(({ id }) => id), dismissing: [], fan: false }),
  update: {
    RemoveCallout: ($, { id }) => {
      const remaining = $.model.callouts.filter((value) => value !== id)
      const next = $.evolve({
        callouts: remaining,
        dismissing: $.model.dismissing.filter((value) => value !== id),
      })
      return remaining.length === 0 ? next.run(restock.make({})) : next
    },
    CloseBanner: ($, { id }) => $.evolve({ dismissing: [...$.model.dismissing, id] }),
    Restocked: ($) => $.evolve({ callouts: callouts.map(({ id }) => id) }),
    Fan: ($, { open }) => $.evolve({ fan: open }),
  },
  view: (h, model) => {
    const { shape } = h.props.appearance
    const { variant } = h.props
    return h.div
      .class('group/callouts mx-1 grid min-w-0 gap-1 py-2')
      .attr('data-sidebar-callouts', variant)
      .attr('data-fanned', model.fan ? '' : undefined)
      .on('pointerenter', ({ pointerType }) =>
        pointerType === 'touch' ? undefined : Message.Fan({ open: true }),
      )
      .on('pointerleave', ({ pointerType }) =>
        pointerType === 'touch' ? undefined : Message.Fan({ open: false }),
      )
      .children(
        callouts
          .filter(({ id }) => model.callouts.includes(id))
          .map(({ id, title, detail }, index) =>
            h.div
              .key(String(id))
              .class(
                'relative min-w-0 mt-(--callout-overlap) transition-[margin-top] duration-160 group-focus-within/callouts:mt-0 motion-reduce:transition-none',
              )
              .style({
                '--callout-overlap': !model.fan && index > 0 ? '-2.75rem' : '0px',
                zIndex: String(5 - index),
              })
              .children(
                variant === 'callout-banners'
                  ? Banner(h, {
                      key: 'callout-' + id,
                      props: { open: !model.dismissing.includes(id), status: 'info' },
                      shape,
                      size: 'compact',
                      dismissible: true,
                      dismissLabel: 'Dismiss ' + title,
                      described: true,
                      onEmit: (event) =>
                        event._tag === 'DismissRequested'
                          ? Message.CloseBanner({ id })
                          : event._tag === 'Exited'
                            ? Message.RemoveCallout({ id })
                            : undefined,
                      children: [
                        BannerTitle(h, { size: 'compact', children: [title] }),
                        BannerDescription(h, { size: 'compact', children: [detail] }),
                      ],
                    })
                  : Card(h, {
                      shape,
                      size: 'compact',
                      label: title,
                      dismissible: true,
                      dismissOnHover: false,
                      dismissLabel: 'Dismiss ' + title,
                      onDismiss: Message.RemoveCallout({ id }),
                      className: 'border bg-surface-2',
                      children: (context) => [
                        CardHeader(h, {
                          ...context,
                          children: [
                            CardTitle(h, { ...context, children: [title] }),
                            CardDescription(h, { ...context, children: [detail] }),
                          ],
                        }),
                      ],
                    }),
              ),
          ),
      )
  },
})
