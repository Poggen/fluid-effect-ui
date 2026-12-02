import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Tabs } from './vendor/effect-ui/fluid/tabs'

const Tab = Schema.Literals(['general', 'billing', 'unavailable'])
const isTab = Schema.is(Tab)
const Message = UiSchema.TaggedEnum({ Requested: { value: Schema.String }, Accepted: {} })

export const ControlledTabs = Html.component({
  name: 'Consumer.ControlledTabs',
  model: Schema.Struct({ selected: Tab, requested: Schema.NullOr(Tab) }),
  message: Message,
}).make({
  init: () => ({ selected: 'general', requested: null }),
  update: {
    Requested: ($, { value }) => (isTab(value) ? $.evolve({ requested: value }) : $.model),
    Accepted: ($) => $.evolve({ selected: $.model.requested ?? $.model.selected }),
  },
  view: (h, model) =>
    h.section
      .attr('aria-label', 'Controlled Tabs')
      .class('space-y-3')
      .children(
        Tabs(h, {
          key: 'settings',
          ariaLabel: 'Settings',
          value: model.selected,
          orientation: 'vertical',
          activateOnFocus: false,
          items: [
            {
              value: 'general',
              label: 'General',
              keepMounted: true,
              panel: h.div.children(
                h.p.children('General panel'),
                h.label.children('Draft', h.input.attr('type', 'text')),
              ),
            },
            { value: 'billing', label: 'Billing', panel: 'Billing panel' },
            {
              value: 'unavailable',
              label: 'Unavailable',
              disabled: true,
              panel: 'Unavailable panel',
            },
          ],
          onSelected: (value) => Message.Requested({ value }),
        }),
        h.output.attr('aria-label', 'Requested tab').children(model.requested ?? ''),
        h.button.on('click', Message.Accepted()).children('Accept requested tab'),
      ),
})
