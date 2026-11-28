import type { Html } from '@effect/ui/html'

type Row = readonly [name: string, type: string, initial: string, description: string]

const api: Readonly<Record<string, readonly Row[]>> = {
  button: [
    ['variant', 'ButtonVariant', 'primary', 'Visual treatment of the button.'],
    ['buttonSize', 'ButtonSize', 'default', 'Default, compact, or square icon sizing.'],
    ['type', 'button | submit | reset', 'button', 'Native form behavior.'],
    ['loading', 'boolean', 'false', 'Show a loading indicator and prevent presses.'],
    ['active', 'boolean', 'false', 'Apply the pressed appearance.'],
    ['leadingIcon / trailingIcon', 'View.Content', '—', 'Content before or after the label.'],
    [
      'shortcut',
      'string | readonly string[]',
      '—',
      'Display key caps. Bind the shortcut in the caller.',
    ],
    ['disabled', 'boolean', 'false', 'Disable the button.'],
  ],
  checkbox: [
    [
      'props.id / label',
      'string',
      '—',
      'Identify the native input and provide its accessible name.',
    ],
    ['props.checked', 'boolean', '—', 'The selection accepted by the parent.'],
    [
      'props.externalLabel',
      'boolean',
      'false',
      'Render the control alone so a FieldLabel can label it.',
    ],
    ['props.indeterminate', 'boolean', 'false', 'Show a dash and announce a mixed selection.'],
    ['props.disabled / readOnly', 'boolean', 'false', 'Prevent selection changes.'],
    [
      'props.invalid / describedBy',
      'boolean / string',
      '—',
      'Associate validation state and help text.',
    ],
    [
      'props.name / value / form',
      'string',
      '—',
      'Participate in native form submission and reset.',
    ],
    ['props.required', 'boolean', 'false', 'Require the checkbox for native form validation.'],
    [
      'props.size / shape / reducedMotion',
      'Presentation options',
      '—',
      'Set density, radius, and motion policy.',
    ],
    [
      'onEmit.ChangeRequested',
      'CheckboxEvents mapping',
      '—',
      'Handle the proposed checked and mixed state.',
    ],
  ],
  'checkbox-group': [
    ['id / label', 'string', '—', 'Identify and name the group.'],
    [
      'items',
      'readonly CheckboxGroupItem[]',
      '—',
      'Options with a unique value, label, and optional disabled or mixed state.',
    ],
    [
      'value',
      'readonly string[]',
      '—',
      'Selected values. Adjacent selected items share a background.',
    ],
    [
      'onChangeRequested',
      '(value: readonly string[]) => Msg',
      '—',
      'Accept a proposed selection in the parent.',
    ],
    ['disabled / readOnly', 'boolean', 'false', 'Prevent selection changes for the group.'],
    ['invalid / describedBy', 'boolean / string', '—', 'Associate validation state and help text.'],
    ['name / form', 'string', '—', 'Associate the native options with a form.'],
    [
      'size / shape / reducedMotion',
      'Presentation options',
      '—',
      'Set density, radius, and motion policy.',
    ],
  ],
  input: [
    ['id', 'string', '—', 'Connect the input to a label and help text.'],
    ['value', 'string', '—', 'The value accepted by the caller.'],
    ['onUpdate', '(value: string) => Msg', '—', 'Request a change when the user types.'],
    ['type', 'InputProps["type"]', 'text', 'Choose the native text field type.'],
    ['invalid', 'boolean', 'false', 'Mark and style the field as invalid.'],
  ],
  select: [
    ['props.items', 'readonly SelectItem[]', '—', 'Provide unique option values and labels.'],
    ['props.open', 'boolean', '—', 'Control whether the popup is open.'],
    ['props.value', 'string | null', '—', 'The accepted selection.'],
    [
      'groups',
      'readonly { label: string; values: readonly string[] }[]',
      '—',
      'Assign option values to labelled groups.',
    ],
    ['onEmit', 'SelectEvents mapping', '—', 'Handle open, close and selection requests.'],
  ],
  'input-message': [
    ['props.value', 'string', '—', 'The accepted draft.'],
    [
      'props.placeholderSuggestion',
      'string',
      '—',
      'Offer a suggestion that Tab accepts when the draft is empty.',
    ],
    [
      'props.suggestions',
      'readonly string[]',
      '—',
      'Display matching suggestions and support keyboard selection.',
    ],
    [
      'slots.left / slots.right',
      'View.Children',
      '—',
      'Render actions through InputMessageWithActions.',
    ],
    [
      'onEmit',
      'InputMessageEvents mapping',
      '—',
      'Handle draft, file, queue, send and stop requests.',
    ],
  ],
}

export function componentApi<Msg>(h: Html.H<Msg>, slug: string) {
  const rows = api[slug]
  if (!rows) return false
  return h.section.class('mt-6 flex min-w-0 flex-col gap-3').children(
    h.h2
      .class('text-site-title font-semibold text-foreground leading-none')
      .children('API Reference'),
    h.div
      .attr('role', 'region')
      .attr('aria-label', 'API props')
      .attr('tabindex', '0')
      .class('overflow-x-auto')
      .children(
        h.table.class('w-full text-left text-site-body').children(
          h.thead
            .class('border-b border-border')
            .children(
              h.tr.children(
                ['Prop', 'Type', 'Default', 'Description'].map((column) =>
                  h.th
                    .key(column)
                    .attr('scope', 'col')
                    .class('px-2 py-3 font-semibold')
                    .children(column),
                ),
              ),
            ),
          h.tbody.children(
            rows.map(([name, type, initial, description]) =>
              h.tr
                .key(name)
                .class('border-b border-border/60')
                .children(
                  h.th
                    .attr('scope', 'row')
                    .class('px-2 py-3 font-normal')
                    .children(h.code.children(name)),
                  h.td.class('px-2 py-3 text-muted-foreground').children(type),
                  h.td.class('px-2 py-3 text-muted-foreground').children(initial),
                  h.td.class('px-2 py-3 text-muted-foreground').children(description),
                ),
            ),
          ),
        ),
      ),
  )
}
