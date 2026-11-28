import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Checkbox } from '@effect-ui-visuals/fluid/checkbox'
import { RadioGroup } from '@effect-ui-visuals/fluid/radio-group'
import { Badge, badgeColors, type BadgeColor } from '@effect-ui-visuals/fluid/badge'
import { Button } from '@effect-ui-visuals/fluid/button'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from '@effect-ui-visuals/fluid/field'
import { FileInput, Input, NumberInput } from '@effect-ui-visuals/fluid/input'
import { Textarea } from '@effect-ui-visuals/fluid/textarea'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const isBadgeColor = (color: string): color is BadgeColor => Object.hasOwn(badgeColors, color)

export const badgeDemos = <Msg>(
  h: Html.H<Msg>,
  { shape, size }: typeof Appearance.Type,
  specimen?: string,
) => {
  const categories = [
    { color: 'violet', label: 'Fiction' },
    { color: 'amber', label: 'Science' },
    { color: 'green', label: 'Philosophy' },
    { color: 'blue', label: 'History' },
    { color: 'rose', label: 'Poetry' },
  ] satisfies ReadonlyArray<{ color: BadgeColor; label: string }>
  return h.div.class('space-y-9').children(
    (['solid', 'dot'] as const)
      .filter((variant) => specimen === undefined || specimen === variant)
      .map((variant) =>
        h.section.attr('data-specimen', variant).children(
          h.h2
            .attr('aria-hidden', specimen === undefined ? undefined : 'true')
            .attr('aria-hidden', specimen === undefined ? undefined : 'true')
            .class((specimen === undefined ? '' : 'sr-only ') + 'mb-4 text-sm font-medium')
            .children(variant === 'solid' ? 'Solid' : 'Dot'),
          h.div
            .class('flex flex-wrap items-center gap-2')
            .children(
              categories.map(({ color, label }) =>
                Badge(h, { shape, size, variant, color, children: [label] }),
              ),
            ),
        ),
      ),
    (specimen === undefined || specimen === 'ghost') &&
      h.section.attr('data-specimen', 'ghost').children(
        h.h2
          .attr('aria-hidden', specimen === undefined ? undefined : 'true')
          .attr('aria-hidden', specimen === undefined ? undefined : 'true')
          .class((specimen === undefined ? '' : 'sr-only ') + 'mb-4 text-sm font-medium')
          .children('Ghost'),
        h.div.class('flex flex-wrap items-center gap-4 text-muted-foreground').children(
          (
            [
              { color: 'green', label: 'Success' },
              { color: 'blue', label: 'Processing' },
              { color: 'gray', label: 'Pending' },
              { color: 'red', label: 'Failed' },
            ] satisfies ReadonlyArray<{ color: BadgeColor; label: string }>
          ).map(({ color, label }) =>
            Badge(h, { shape, size, variant: 'ghost', color, children: [label] }),
          ),
        ),
      ),
    (specimen === undefined || specimen === 'colors') &&
      h.section.attr('data-specimen', 'colors').children(
        h.h2
          .attr('aria-hidden', specimen === undefined ? undefined : 'true')
          .attr('aria-hidden', specimen === undefined ? undefined : 'true')
          .class((specimen === undefined ? '' : 'sr-only ') + 'mb-4 text-sm font-medium')
          .children('Colors'),
        h.div.class('flex flex-col gap-3').children(
          (['solid', 'dot'] as const).map((variant) =>
            h.div.class('flex flex-wrap items-center gap-2').children(
              Object.entries(badgeColors).map(([color]) =>
                isBadgeColor(color)
                  ? Badge(h, {
                      shape,
                      size,
                      variant,
                      color,
                      children: [color.charAt(0).toUpperCase() + color.slice(1)],
                    })
                  : undefined,
              ),
            ),
          ),
        ),
      ),
  )
}

const Message = UiSchema.TaggedEnum({
  Changed: { value: Schema.String },
  InvalidChanged: { value: Schema.String },
  NumberChanged: { value: Schema.String },
  Submitted: {},
})
export const FieldDemos = Html.component({
  name: 'FieldDemos',
  props: Schema.Struct({
    kind: Schema.Literals(['input', 'textarea']),
    appearance: Appearance,
    variant: Schema.optionalKey(Schema.String),
  }),
  model: Schema.Struct({
    value: Schema.String,
    invalidValue: Schema.String,
    number: Schema.String,
    submitted: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: ({ props: { kind } }) => ({
    value: '',
    invalidValue: kind === 'input' ? 'ada@anthropic' : 'Hi',
    number: '',
    submitted: false,
  }),
  update: {
    Changed: ($, { value }) => $.evolve({ value, submitted: false }),
    InvalidChanged: ($, { value }) => $.evolve({ invalidValue: value }),
    NumberChanged: ($, { value }) => $.evolve({ number: value }),
    Submitted: ($) => $.evolve({ submitted: true }),
  },
  view: (h, { value, invalidValue, number, submitted }) => {
    const { shape, size } = h.props.appearance
    const multiline = h.props.kind === 'textarea'
    const control = multiline ? Textarea : Input
    const variant = h.props.variant ?? 'basic'
    const id = `demo-${h.props.kind}-${variant}`
    const placeholder = multiline ? 'Type your message here.' : 'you@company.com'
    const basic = control(h, {
      shape,
      size,
      id,
      value,
      onUpdate: Message.Changed,
      placeholder,
      ariaLabel: multiline ? 'Message' : 'Email',
      ...(multiline ? {} : { type: 'email' as const }),
    })
    if (variant === 'with-field' || variant === 'invalid') {
      const invalid = variant === 'invalid'
      return h.div.class(multiline ? 'w-full max-w-sm' : 'w-full max-w-xs').children(
        Field(h, {
          shape,
          size,
          props: { described: true, invalid },
          view: (parts) => {
            const error = FieldError(h, {
              size,
              children: [
                multiline ? 'Write at least 20 characters' : 'Enter a valid email address',
              ],
            })
            return h.div.class('grid gap-1').children(
              parts.label(
                FieldLabel(h, {
                  size,
                  children: [
                    invalid
                      ? multiline
                        ? 'Bio'
                        : 'Work email address'
                      : multiline
                        ? 'Feedback'
                        : 'Username',
                  ],
                }),
              ),
              parts.control(
                control(h, {
                  shape,
                  size,
                  id,
                  value: invalid ? invalidValue : value,
                  invalid,
                  onUpdate: invalid ? Message.InvalidChanged : Message.Changed,
                  placeholder: multiline ? "What worked, what didn't?" : 'ada',
                }),
              ),
              invalid
                ? error && parts.error(error)
                : parts.description(
                    FieldDescription(h, {
                      size,
                      children: [
                        multiline
                          ? 'It grows with your text.'
                          : 'Choose a unique username for your account.',
                      ],
                    }),
                  ),
            )
          },
        }),
      )
    }
    if (variant === 'disabled')
      return h.div.class(multiline ? 'w-full max-w-sm' : 'w-full max-w-xs').children(
        control(h, {
          shape,
          size,
          id,
          value: '',
          disabled: true,
          placeholder: multiline ? 'Comments are closed.' : 'Read-only workspace',
          ariaLabel: multiline ? 'Comment' : 'Workspace',
        }),
      )
    if (variant === 'types')
      return h.div.class('grid w-full max-w-xs gap-3').children(
        Input(h, {
          shape,
          size,
          id,
          type: 'password',
          value,
          onUpdate: Message.Changed,
          placeholder: 'Password',
          ariaLabel: 'Password',
        }),
        NumberInput(h, {
          shape,
          size,
          id: id + '-quantity',
          value: number,
          min: 1,
          placeholder: 'Seats',
          ariaLabel: 'Seats',
          onUpdate: Message.NumberChanged,
        }),
        FileInput(h, {
          shape,
          size,
          id: id + '-file',
          ariaLabel: 'Attachment',
        }),
      )
    if (variant === 'with-a-button')
      return h.div
        .class(multiline ? 'grid w-full max-w-sm gap-2' : 'flex w-full max-w-sm gap-2')
        .children(
          basic,
          Button(h, {
            shape,
            buttonSize: size,
            onPress: Message.Submitted(),
            children: [multiline ? 'Send message' : 'Subscribe'],
          }),
          submitted &&
            h.output
              .attr('aria-live', 'polite')
              .class('text-sm text-muted-foreground')
              .children(multiline ? 'Message sent' : 'Subscribed'),
        )
    return h.div.class(multiline ? 'w-full max-w-sm' : 'w-full max-w-xs').children(basic)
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
    variant: Schema.optionalKey(Schema.String),
  }),
  model: Schema.Struct({ checked: Schema.Boolean, value: Schema.NullOr(Schema.String) }),
  message: ChoiceMessage,
}).make({
  init: ({ props: { variant } }) => ({ checked: variant === 'with-a-description', value: 'a' }),
  update: {
    Checked: ($, { checked }) => $.evolve({ checked }),
    Selected: ($, { value }) => $.evolve({ value }),
  },
  view: (h, { checked, value }) => {
    const { shape, size } = h.props.appearance
    const variant = h.props.variant ?? 'basic'
    const id = `demo-checkbox-${variant}`
    if (h.props.kind === 'radio-group')
      return RadioGroup(h, {
        key: 'options',
        props: {
          id: 'options',
          shape,
          size,
          name: 'options',
          label: 'Options',
          value,
          items: [
            { value: 'a', label: 'Option A' },
            { value: 'b', label: 'Option B' },
            { value: 'c', label: 'Option C' },
          ],
        },
        onEmit: { ChangeRequested: ChoiceMessage.Selected },
      })
    const invalid = variant === 'invalid-and-disabled'
    const description = variant === 'with-a-description'
    const details = invalid || description
    const label = invalid
      ? 'I agree to the code of conduct'
      : description
        ? 'Product updates'
        : 'Accept terms and conditions'
    const detailsId = `${id}-description`
    const fieldLabel = FieldLabel(h, { htmlFor: id, size, children: [label] })
    const field = Field(h, {
      key: id,
      size,
      orientation: 'horizontal',
      props: { id, invalid },
      ...(details ? {} : { className: 'w-auto' }),
      view: () => [
        Checkbox(h, {
          key: id,
          props: {
            id,
            shape,
            size,
            checked,
            invalid,
            label,
            externalLabel: true,
            ...(details ? { describedBy: detailsId } : {}),
          },
          onEmit: { ChangeRequested: ({ checked }) => ChoiceMessage.Checked({ checked }) },
        }),
        details
          ? FieldContent(h, {
              children: [
                fieldLabel,
                invalid
                  ? FieldError(h, { id: detailsId, size, children: ['Required to join the event'] })
                  : FieldDescription(h, {
                      id: detailsId,
                      size,
                      children: ['One email a month, never more.'],
                    }),
              ],
            })
          : fieldLabel,
      ],
    })
    if (!details) return field
    return h.div.class('flex w-full max-w-xs flex-col gap-5').children(
      field,
      invalid &&
        Field(h, {
          key: 'locked',
          size,
          orientation: 'horizontal',
          props: { id: 'checkbox-locked', disabled: true },
          view: () => [
            Checkbox(h, {
              key: 'locked',
              props: {
                id: 'checkbox-locked',
                shape,
                size,
                label: 'Managed by your admin',
                checked: true,
                disabled: true,
                externalLabel: true,
              },
            }),
            FieldLabel(h, {
              htmlFor: 'checkbox-locked',
              size,
              children: ['Managed by your admin'],
            }),
          ],
        }),
    )
  },
})
