import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { InputCopy } from '@effect-ui-visuals/fluid/input-copy'
import { InputField, InputGroup } from '@effect-ui-visuals/fluid/input-group'
import { Schema } from 'effect'
import { registry } from './home-install-prompt'
import { Appearance } from './preferences'

const Message = UiSchema.TaggedEnum({
  Updated: { value: Schema.String },
  CodeUpdated: { value: Schema.String },
  Copied: { success: Schema.Boolean },
})
const searchGlyph = 'm21 21-4.35-4.35M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z'
const mailGlyph =
  'm2 7 8.165 5.715c.661.463.992.695 1.351.784a2 2 0 0 0 .968 0c.36-.09.69-.32 1.351-.784L22 7M6.8 20h10.4c1.68 0 2.52 0 3.162-.327a3 3 0 0 0 1.311-1.311C22 17.72 22 16.88 22 15.2V8.8c0-1.68 0-2.52-.327-3.162a3 3 0 0 0-1.311-1.311C19.72 4 18.88 4 17.2 4H6.8c-1.68 0-2.52 0-3.162.327a3 3 0 0 0-1.311 1.311C2 6.28 2 7.12 2 8.8v6.4c0 1.68 0 2.52.327 3.162a3 3 0 0 0 1.311 1.311C4.28 20 5.12 20 6.8 20Z'
const installCommand = 'bunx shadcn@4.23.0 add ' + registry + 'fluid.json --yes'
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
          width: size === 'compact' ? '14' : '16',
          height: size === 'compact' ? '14' : '16',
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '1.5',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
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
      return h.div
        .class(
          'grid max-w-full min-w-0 grid-cols-1 ' +
            (variant === 'gallery' ? 'w-full ' : 'w-72 ') +
            (variant === 'copy-callback' ? 'gap-2' : 'gap-4'),
        )
        .children(
          copy(),
          variant === 'left-aligned' && copy(true),
          variant === 'copy-callback' &&
            h.output
              .attr('aria-live', 'polite')
              .class('px-1 text-site-caption text-muted-foreground')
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
                icon: icon(error ? mailGlyph : searchGlyph),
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
            icon: icon(mailGlyph),
          }),
      ],
    })
  },
})
