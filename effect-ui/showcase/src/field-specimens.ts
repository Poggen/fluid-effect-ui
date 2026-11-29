import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Checkbox } from '@effect-ui-visuals/fluid/checkbox'
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from '@effect-ui-visuals/fluid/field'
import { Input } from '@effect-ui-visuals/fluid/input'
import { Select } from '@effect-ui-visuals/fluid/select'
import { Textarea } from '@effect-ui-visuals/fluid/textarea'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const Message = UiSchema.TaggedEnum({
  Changed: { id: Schema.String, value: Schema.String },
  Checked: { id: Schema.String, checked: Schema.Boolean },
  Opened: { open: Schema.Boolean },
  Selected: { value: Schema.String },
  Submitted: {},
})
export const FieldCompositionDemos = Html.component({
  name: 'Showcase.FieldCompositionDemos',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.optionalKey(Schema.String) }),
  model: Schema.Struct({
    values: Schema.Record(Schema.String, Schema.String),
    checks: Schema.Record(Schema.String, Schema.Boolean),
    open: Schema.Boolean,
    selected: Schema.String,
    submitted: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: ({ props }) => ({
    values: {},
    checks: { replies: true, kubernetes: true },
    open: false,
    selected: props.variant === 'horizontal' ? 'English' : '',
    submitted: false,
  }),
  update: {
    Changed: ($, { id, value }) => $.evolve({ values: { ...$.model.values, [id]: value } }),
    Checked: ($, { id, checked }) => $.evolve({ checks: { ...$.model.checks, [id]: checked } }),
    Opened: ($, { open }) => $.evolve({ open }),
    Selected: ($, { value }) => $.evolve({ selected: value, open: false }),
    Submitted: ($) => $.evolve({ submitted: true }),
  },
  view: (h, model) => {
    const { shape, size } = h.props.appearance
    const variant = h.props.variant ?? 'input'
    const errorFor = (key: string) =>
      !model.submitted
        ? ''
        : key === 'company' && !model.values.company?.trim()
          ? 'Company is required'
          : key === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(model.values.email ?? '')
            ? 'Enter a valid email address'
            : ''
    const input = (
      id: string,
      label: string,
      placeholder = '',
      description = '',
      multiline = false,
      error = '',
    ) =>
      Field(h, {
        key: id,
        shape,
        size,
        props: { invalid: !!error, described: !!description },
        view: (parts) => {
          const feedback = FieldError(h, { size, children: [error] })
          const control = multiline ? Textarea : Input
          return h.div.class('grid gap-1').children(
            parts.label(FieldLabel(h, { size, children: [label] })),
            parts.control(
              control(h, {
                id: `field-${variant}-${id}`,
                shape,
                size,
                value:
                  model.values[id] ?? (variant === 'validation-and-errors' ? 'ada@anthropic' : ''),
                placeholder,
                invalid: !!error,
                onUpdate: ({ value }) => Message.Changed({ id, value }),
              }),
            ),
            description &&
              parts.description(FieldDescription(h, { size, children: [description] })),
            feedback && parts.error(feedback),
          )
        },
      })
    const select = (
      label: string,
      items: ReadonlyArray<string>,
      description: string,
      horizontal = false,
    ) => {
      const triggerId = `field-${variant}-select`
      const descriptionId = triggerId + '-description'
      return Field(h, {
        key: 'select-field',
        shape,
        size,
        orientation: horizontal ? 'horizontal' : 'vertical',
        props: { id: triggerId },
        view: (parts) => {
          const heading = parts.label(
            FieldLabel(h, { size, htmlFor: triggerId, children: [label] }),
          )
          const details =
            description && FieldDescription(h, { id: descriptionId, size, children: [description] })
          const menu = Select(h, {
            key: 'select',
            shape,
            size,
            ariaLabel: label,
            triggerClassName: horizontal ? '' : 'w-full',
            ...(description ? { triggerDescribedBy: descriptionId } : {}),
            props: {
              id: triggerId,
              open: model.open,
              value: model.selected || null,
              items: items.map((label) => ({ value: label, label })),
              placeholder: horizontal
                ? 'Pick one'
                : variant === 'form'
                  ? 'Select an option'
                  : 'Choose a department',
            },
            onEmit: {
              RequestedOpen: () => Message.Opened({ open: true }),
              RequestedClose: () => Message.Opened({ open: false }),
              Settled: () => undefined,
              Picked: ({ value }) =>
                typeof value === 'string' ? Message.Selected({ value }) : undefined,
            },
          })
          return horizontal
            ? [FieldContent(h, { children: [heading, details] }), menu]
            : [heading, menu, details]
        },
      })
    }
    const checkbox = (id: string, label: string, description = '', error = '') => {
      const controlId = `field-${variant}-${id}`
      const feedbackId = controlId + '-feedback'
      return Field(h, {
        key: id,
        shape,
        size,
        orientation: 'horizontal',
        props: { id: controlId, invalid: !!error },
        view: (parts) => {
          const heading = parts.label(FieldLabel(h, { size, children: [label] }))
          return [
            Checkbox(h, {
              key: id,
              props: {
                id: controlId,
                shape,
                size,
                label,
                externalLabel: true,
                checked: model.checks[id] ?? false,
                invalid: !!error,
                ...(error || description ? { describedBy: feedbackId } : {}),
              },
              onEmit: { ChangeRequested: ({ checked }) => Message.Checked({ id, checked }) },
            }),
            error || description
              ? FieldContent(h, {
                  children: [
                    heading,
                    error
                      ? FieldError(h, { id: feedbackId, size, children: [error] })
                      : FieldDescription(h, { id: feedbackId, size, children: [description] }),
                  ],
                })
              : heading,
          ]
        },
      })
    }
    if (variant === 'textarea')
      return h.div
        .class('w-full max-w-sm')
        .children(
          input(
            'feedback',
            'Feedback',
            "What worked, what didn't?",
            'It grows with your text.',
            true,
          ),
        )
    if (variant === 'select' || variant === 'horizontal')
      return h.div
        .class(variant === 'horizontal' ? 'w-full max-w-md' : 'w-full max-w-sm')
        .children(
          select(
            variant === 'horizontal' ? 'Language' : 'Department',
            variant === 'horizontal'
              ? ['English', 'Français']
              : ['Design', 'Engineering', 'Research'],
            variant === 'horizontal'
              ? 'Used across the app and in emails.'
              : 'Where you spend most of your week.',
            variant === 'horizontal',
          ),
        )
    if (variant === 'checkbox')
      return FieldSet(h, {
        className: 'w-full max-w-sm',
        children: [
          FieldLegend(h, { size, variant: 'label', children: ['Notify me about'] }),
          FieldGroup(h, {
            children: [
              checkbox('replies', 'Replies to my comments'),
              checkbox('mentions', 'Mentions', 'Only from people in your workspace.'),
            ],
          }),
        ],
      })
    if (variant === 'choice-card')
      return FieldGroup(h, {
        className: 'w-full max-w-sm',
        children: (
          [
            ['kubernetes', 'Kubernetes', 'Run GPU workloads on a K8s cluster.'],
            ['vm', 'Virtual machine', 'Access a cluster to run GPU workloads.'],
          ] as const
        ).map(([id, title, description]) => {
          const control = 'field-choice-' + id
          const details = control + '-details'
          return FieldLabel(h, {
            htmlFor: control,
            shape,
            size,
            children: [
              Field(h, {
                key: id,
                shape,
                size,
                orientation: 'horizontal',
                props: { id: control },
                view: () => [
                  Checkbox(h, {
                    key: id,
                    props: {
                      id: control,
                      label: title,
                      externalLabel: true,
                      shape,
                      size,
                      checked: model.checks[id] ?? false,
                      describedBy: details,
                    },
                    onEmit: {
                      ChangeRequested: ({ checked }) => Message.Checked({ id, checked }),
                    },
                  }),
                  FieldContent(h, {
                    children: [
                      FieldTitle(h, { size, children: [title] }),
                      FieldDescription(h, { id: details, size, children: [description] }),
                    ],
                  }),
                ],
              }),
            ],
          })
        }),
      })
    if (variant === 'fieldset')
      return FieldSet(h, {
        className: 'w-full max-w-sm',
        children: [
          FieldLegend(h, { size, children: ['Address'] }),
          FieldDescription(h, { size, children: ['We need your address to deliver your order.'] }),
          FieldGroup(h, {
            children: [
              input('street', 'Street address', '123 Main St'),
              h.div
                .class('grid grid-cols-2 gap-4')
                .children(input('city', 'City', 'Paris'), input('zip', 'Postal code', '75001')),
            ],
          }),
        ],
      })
    if (variant === 'validation-and-errors')
      return h.div.class('grid w-full max-w-sm gap-4').children(
        input('email', 'Work email address', '', '', false, 'Enter a valid email address'),
        FieldError(h, {
          size,
          errors: [{ message: 'At least 8 characters' }, { message: 'One number' }],
        }),
      )
    if (variant === 'separator')
      return FieldGroup(h, {
        className: 'w-full max-w-sm',
        children: [
          input('sso', 'Work email', 'you@company.com'),
          FieldSeparator(h, { size, children: ['Or continue with'] }),
          Button(h, {
            shape,
            buttonSize: size,
            variant: 'secondary',
            children: ['Continue with SSO'],
          }),
        ],
      })
    if (variant === 'form') {
      const valid =
        model.submitted && !errorFor('company') && !errorFor('email') && model.checks.conduct
      return h.form
        .attr('novalidate', '')
        .class('grid w-full max-w-sm gap-6')
        .on('submit', () => Message.Submitted(), { preventDefault: true })
        .children(
          FieldSet(h, {
            children: [
              FieldLegend(h, { size, children: ['Request to join'] }),
              FieldDescription(h, { size, children: ['We read every request before the event.'] }),
              FieldGroup(h, {
                children: [
                  input('company', 'Company *', '', '', false, errorFor('company')),
                  input(
                    'email',
                    'Work email address *',
                    'you@company.com',
                    '',
                    false,
                    errorFor('email'),
                  ),
                  select(
                    'What stage is your company at?',
                    ['Pre-seed', 'Seed', 'Series A', 'Series B', 'Growth'],
                    '',
                  ),
                  checkbox(
                    'conduct',
                    'I agree to the code of conduct *',
                    '',
                    model.submitted && !model.checks.conduct ? 'Required to join the event' : '',
                  ),
                  input('notes', "Is there anything else you'd like us to know?", '', '', true),
                ],
              }),
            ],
          }),
          Button(h, { shape, buttonSize: size, type: 'submit', children: ['Request to Join'] }),
          valid &&
            h.output
              .attr('role', 'status')
              .class('text-sm text-muted-foreground')
              .children('Request sent.'),
        )
    }
    return h.div
      .class('w-full max-w-sm')
      .children(input('username', 'Username', 'ada', 'Choose a unique username for your account.'))
  },
})
