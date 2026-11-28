import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Checkbox } from '@effect-ui-visuals/fluid/checkbox'
import { RadioGroup } from '@effect-ui-visuals/fluid/radio-group'
import { Badge } from '@effect-ui-visuals/fluid/badge'
import { Input } from '@effect-ui-visuals/fluid/input'
import { Textarea } from '@effect-ui-visuals/fluid/textarea'
import { Schema } from 'effect'
import { Appearance } from './preferences'

export const badgeDemos = <Msg>(h: Html.H<Msg>, { shape, size }: typeof Appearance.Type) =>
  h.div
    .class('space-y-9')
    .children(
      h.section.children(
        h.h2.class('mb-4 text-sm font-medium').children('Solid'),
        Badge(h, { shape, size, children: ['Draft'] }),
      ),
      h.section.children(
        h.h2.class('mb-4 text-sm font-medium').children('Dot'),
        Badge(h, { shape, size, variant: 'dot', color: 'green', children: ['Open'] }),
      ),
      h.section.children(
        h.h2.class('mb-4 text-sm font-medium').children('Colors'),
        h.div
          .class('flex flex-wrap gap-2')
          .children(
            (['red', 'amber', 'green', 'blue', 'purple'] as const).map((color) =>
              Badge(h, { shape, size, color, children: [color] }),
            ),
          ),
      ),
    )

const Message = UiSchema.TaggedEnum({
  Changed: { value: Schema.String },
  InvalidChanged: { value: Schema.String },
})
export const FieldDemos = Html.component({
  name: 'FieldDemos',
  props: Schema.Struct({ kind: Schema.Literals(['input', 'textarea']), appearance: Appearance }),
  model: Schema.Struct({ value: Schema.String, invalidValue: Schema.String }),
  message: Message,
}).make({
  init: () => ({ value: '', invalidValue: 'Invalid value' }),
  update: {
    Changed: ($, { value }) => $.evolve({ value }),
    InvalidChanged: ($, { value }) => $.evolve({ invalidValue: value }),
  },
  view: (h, { value, invalidValue }) => {
    const { shape, size } = h.props.appearance
    const control = h.props.kind === 'input' ? Input : Textarea
    return h.div.class('max-w-sm space-y-9').children(
      h.section.children(
        h.h2.class('mb-4 text-sm font-medium').children('Basic'),
        h.label.attr('for', 'basic').class('mb-1.5 block text-sm').children('Name'),
        control(h, {
          shape,
          size,
          id: 'basic',
          value,
          onUpdate: Message.Changed,
          placeholder: 'Name',
        }),
      ),
      h.section.children(
        h.h2.class('mb-4 text-sm font-medium').children('Invalid'),
        control(h, {
          shape,
          size,
          id: 'invalid',
          value: invalidValue,
          onUpdate: Message.InvalidChanged,
          ariaLabel: 'Invalid example',
          invalid: true,
        }),
      ),
      h.section.children(
        h.h2.class('mb-4 text-sm font-medium').children('Disabled'),
        control(h, {
          shape,
          size,
          id: 'disabled',
          value: '',
          ariaLabel: 'Disabled example',
          disabled: true,
        }),
      ),
    )
  },
})

const ChoiceMessage = UiSchema.TaggedEnum({
  Checked: { checked: Schema.Boolean },
  Selected: { value: Schema.NullOr(Schema.String) },
})
export const ChoiceDemos = Html.component({
  name: 'ChoiceDemos',
  props: Schema.Struct({
    kind: Schema.Literals(['checkbox', 'radio-group']),
    appearance: Appearance,
  }),
  model: Schema.Struct({ checked: Schema.Boolean, value: Schema.NullOr(Schema.String) }),
  message: ChoiceMessage,
}).make({
  init: () => ({ checked: false, value: 'daily' }),
  update: {
    Checked: ($, { checked }) => $.evolve({ checked }),
    Selected: ($, { value }) => $.evolve({ value }),
  },
  view: (h, { checked, value }) =>
    h.props.kind === 'checkbox'
      ? Checkbox(h, {
          key: 'updates',
          props: {
            shape: h.props.appearance.shape,
            size: h.props.appearance.size,
            id: 'updates',
            label: 'Send updates',
            checked,
          },
          onEmit: { ChangeRequested: ({ checked }) => ChoiceMessage.Checked({ checked }) },
        })
      : RadioGroup(h, {
          key: 'digest',
          props: {
            id: 'digest',
            shape: h.props.appearance.shape,
            size: h.props.appearance.size,
            name: 'digest',
            label: 'Digest frequency',
            value,
            items: [
              { value: 'daily', label: 'Daily' },
              { value: 'weekly', label: 'Weekly' },
              { value: 'monthly', label: 'Monthly', disabled: true },
            ],
          },
          onEmit: { ChangeRequested: ({ value }) => ChoiceMessage.Selected({ value }) },
        }),
})
