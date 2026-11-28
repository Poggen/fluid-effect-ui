import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { InputCopy } from '@effect-ui-visuals/fluid/input-copy'
import { InputField, InputGroup } from '@effect-ui-visuals/fluid/input-group'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const Message = UiSchema.TaggedEnum({
  Updated: { value: Schema.String },
  CodeUpdated: { value: Schema.String },
  Copied: { success: Schema.Boolean },
})
export const InputDemos = Html.component({
  name: 'Showcase.InputDemos',
  props: Schema.Struct({
    kind: Schema.Literals(['input-copy', 'input-group']),
    appearance: Appearance,
  }),
  model: Schema.Struct({
    value: Schema.String,
    code: Schema.String,
    copied: Schema.NullOr(Schema.Boolean),
  }),
  message: Message,
}).make({
  init: () => ({ value: 'Workspace', code: '', copied: null }),
  update: {
    Updated: ($, { value }) => $.evolve({ value }),
    CodeUpdated: ($, { value }) => $.evolve({ code: value }),
    Copied: ($, { success }) => $.evolve({ copied: success }),
  },
  view: (h, { value, code, copied }) => {
    const { shape, size } = h.props.appearance
    return h.props.kind === 'input-copy'
      ? h.div.class('grid max-w-sm gap-3').children(
          InputCopy(h, {
            key: 'copy-link',
            props: {
              id: 'copy-link',
              value: 'https://example.com/workspace',
              label: 'Workspace link',
              shape,
              size,
            },
            onEmit: {
              Copied: () => Message.Copied({ success: true }),
              CopyFailed: () => Message.Copied({ success: false }),
            },
          }),
          h.output
            .class('text-sm text-muted-foreground')
            .children(copied === true ? 'Copied' : copied === false ? 'Copy failed' : ''),
        )
      : InputGroup(h, {
          id: 'workspace-fields',
          shape,
          size,
          children: [
            InputField(h, {
              id: 'name',
              index: 0,
              value,
              label: 'Workspace name',
              shape,
              size,
              onUpdate: Message.Updated,
            }),
            InputField(h, {
              id: 'account',
              index: 1,
              value: 'team@example.com',
              label: 'Account email',
              readOnly: true,
              shape,
              size,
            }),
            InputField(h, {
              id: 'code',
              index: 2,
              value: code,
              onUpdate: Message.CodeUpdated,
              label: 'Invite code',
              error: 'Enter a valid invite code',
              shape,
              size,
            }),
          ],
        })
  },
})
