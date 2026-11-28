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
const installCommand = 'npx shadcn@latest add https://fluid-effect-ui.vercel.app/r/input-copy.json'
export const InputDemos = Html.component({
  name: 'Showcase.InputDemos',
  props: Schema.Struct({
    kind: Schema.Literals(['input-copy', 'input-group']),
    appearance: Appearance,
    variant: Schema.optionalKey(Schema.String),
  }),
  model: Schema.Struct({
    value: Schema.String,
    code: Schema.String,
    copied: Schema.NullOr(Schema.Boolean),
    count: Schema.Number,
  }),
  message: Message,
}).make({
  init: ({ props }) => ({
    value: props.variant === 'error-state' ? 'bad@' : '',
    code: '',
    copied: null,
    count: 0,
  }),
  update: {
    Updated: ($, { value }) => $.evolve({ value }),
    CodeUpdated: ($, { value }) => $.evolve({ code: value }),
    Copied: ($, { success }) =>
      $.evolve({ copied: success, count: $.model.count + (success ? 1 : 0) }),
  },
  view: (h, { value, code, copied, count }) => {
    const { shape, size } = h.props.appearance
    const variant = h.props.variant ?? 'basic'
    const icon = (path: string) =>
      h.svg
        .attrs({
          width: '16',
          height: '16',
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '1.5',
          'aria-hidden': 'true',
        })
        .children(h.path.attr('d', path))
    if (h.props.kind === 'input-copy') {
      const copy = (button = false) =>
        InputCopy(h, {
          key: `copy-${variant}-${button}`,
          props: {
            id: `copy-${variant}-${button}`,
            className: 'min-w-0 max-w-full',
            shape,
            size,
            value:
              variant === 'disabled'
                ? 'ABCD-1234-EFGH'
                : variant === 'copy-callback'
                  ? 'https://fluidfunctionalism.com/r/input-copy'
                  : installCommand,
            variant: button || variant === 'button-variant' ? 'button' : 'icon',
            align: variant === 'left-aligned' ? 'left' : 'right',
            disabled: variant === 'disabled',
            ...(variant === 'with-label'
              ? { label: 'Install command' }
              : variant === 'disabled'
                ? { label: 'Invite code' }
                : variant === 'copy-callback'
                  ? { label: 'Share link' }
                  : {}),
          },
          onEmit: {
            Copied: () => Message.Copied({ success: true }),
            CopyFailed: () => Message.Copied({ success: false }),
          },
        })
      return h.div.class('grid w-72 max-w-full min-w-0 grid-cols-1 gap-4').children(
        copy(),
        variant === 'left-aligned' && copy(true),
        variant === 'copy-callback' &&
          h.output
            .attr('aria-live', 'polite')
            .class('px-1 text-xs text-muted-foreground')
            .children(
              copied === false
                ? 'Copy failed'
                : `Copied ${count} ${count === 1 ? 'time' : 'times'}`,
            ),
      )
    }
    const error = variant === 'error-state'
    const multiple = variant === 'multiple-fields'
    return InputGroup(h, {
      id: `fields-${variant}`,
      shape,
      size,
      children: [
        InputField(h, {
          id: `field-${variant}`,
          index: 0,
          shape,
          size,
          value,
          onUpdate: Message.Updated,
          label: multiple ? 'Name' : error ? 'Email' : 'Search',
          placeholder: multiple ? 'Your name' : error ? 'you@example.com' : 'Search teamspaces...',
          ...(!multiple
            ? {
                icon: icon(
                  error
                    ? 'm3 5 9 7 9-7M3 5h18v14H3z'
                    : 'M21 21l-5-5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0',
                ),
              }
            : {}),
          ...(error ? { error: 'Please enter a valid email address.' } : {}),
        }),
        multiple &&
          InputField(h, {
            id: 'field-email',
            index: 1,
            shape,
            size,
            value: code,
            onUpdate: Message.CodeUpdated,
            label: 'Email',
            placeholder: 'you@example.com',
            icon: icon('m3 5 9 7 9-7M3 5h18v14H3z'),
          }),
      ],
    })
  },
})
