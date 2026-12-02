import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Switch } from './vendor/effect-ui/fluid/switch'

const Message = UiSchema.TaggedEnum({
  Changed: { checked: Schema.Boolean, accept: Schema.Boolean },
  Submitted: {},
})

export const SwitchForm = Html.component({
  name: 'Consumer.SwitchForm',
  model: Schema.Struct({
    checked: Schema.Boolean,
    requests: Schema.Natural,
    submissions: Schema.Natural,
  }),
  message: Message,
}).make({
  init: () => ({ checked: false, requests: 0, submissions: 0 }),
  update: {
    Changed: ($, { checked, accept }) =>
      $.evolve({
        checked: accept ? checked : $.model.checked,
        requests: $.model.requests + 1,
      }),
    Submitted: ($) => $.evolve({ submissions: $.model.submissions + 1 }),
  },
  view: (h, model) =>
    h.form
      .attr('aria-label', 'Switch form')
      .on('submit', Message.Submitted(), { preventDefault: true })
      .children(
        Switch(h, {
          key: 'accepted',
          props: { id: 'switch-accept', label: 'Accept change', checked: model.checked },
          onEmit: { ChangeRequested: ({ checked }) => Message.Changed({ checked, accept: true }) },
        }),
        Switch(h, {
          key: 'refused',
          props: { id: 'switch-refuse', label: 'Keep current value', checked: false },
          onEmit: { ChangeRequested: ({ checked }) => Message.Changed({ checked, accept: false }) },
        }),
        h.output.attr('aria-label', 'Switch requests').children(String(model.requests)),
        h.output.attr('aria-label', 'Form submissions').children(String(model.submissions)),
        h.button.attr('type', 'submit').children('Submit switch form'),
      ),
})
