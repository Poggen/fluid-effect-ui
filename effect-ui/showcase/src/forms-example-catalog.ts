/** Ordered against Fluid Functionalism React 1f716642; gaps remain explicit in the audit. */
export const formsExampleCatalog = {
  field: [
    {
      id: 'form',
      title: 'Form',
    },
    {
      id: 'input',
      title: 'Input',
    },
    {
      id: 'textarea',
      title: 'Textarea',
    },
    {
      id: 'select',
      title: 'Select',
    },
    {
      id: 'checkbox',
      title: 'Checkbox',
    },
    {
      id: 'choice-card',
      title: 'Choice card',
      code: "FieldLabel(h, { htmlFor: 'choice', children: [Field(h, { orientation: 'horizontal', props: { id: 'choice' }, view: () => [Checkbox(h, { key: 'choice', props: { id: 'choice', label: 'Kubernetes', externalLabel: true, checked }, onEmit }), FieldContent(h, { children: [FieldTitle(h, { children: ['Kubernetes'] })] })] })] })",
    },
    {
      id: 'fieldset',
      title: 'Fieldset',
    },
    {
      id: 'validation-and-errors',
      title: 'Validation and errors',
    },
    {
      id: 'horizontal',
      title: 'Horizontal',
    },
    {
      id: 'separator',
      title: 'Separator',
    },
  ],
  input: [
    {
      id: 'basic',
      title: 'Basic',
      code: "Input(h, { id: 'email', type: 'email', ariaLabel: 'Email', placeholder: 'you@company.com', value, onUpdate: Message.Changed })",
    },
    {
      id: 'with-field',
      title: 'With Field',
      code: "Field(h, { props: { described: true }, view: parts => h.div.children(\n  parts.label(FieldLabel(h, { children: ['Username'] })),\n  parts.control(Input(h, { id: 'username', value, onUpdate: Message.Changed, placeholder: 'ada' })),\n  parts.description(FieldDescription(h, { children: ['Choose a unique username for your account.'] })),\n) })",
    },
    {
      id: 'invalid',
      title: 'Invalid',
      code: "Input(h, { id: 'email', value, invalid: true, describedBy: 'email-error', ariaLabel: 'Work email address', onUpdate: Message.Changed })\nFieldError(h, { id: 'email-error', children: ['Enter a valid email address'] })",
    },
    {
      id: 'disabled',
      title: 'Disabled',
      code: "Input(h, { id: 'workspace', value: '', placeholder: 'Read-only workspace', ariaLabel: 'Workspace', disabled: true })",
    },
    {
      id: 'types',
      title: 'Types',
      code: "Input(h, { id: 'password', type: 'password', value, placeholder: 'Password', ariaLabel: 'Password', onUpdate: Message.Changed })\nNumberInput(h, { id: 'seats', value: seats, min: 1, onUpdate: Message.NumberChanged })\nFileInput(h, { id: 'file', name: 'attachment', ariaLabel: 'Attachment' })",
    },
    {
      id: 'with-a-button',
      title: 'With a button',
      code: "h.div.class('flex gap-2').children(\n  Input(h, { id: 'email', type: 'email', value, ariaLabel: 'Email', onUpdate: Message.Changed }),\n  Button(h, { children: ['Subscribe'], onPress: Message.Submitted() }),\n)",
    },
  ],
  textarea: [
    {
      id: 'basic',
      title: 'Basic',
      code: "Textarea(h, { id: 'message', ariaLabel: 'Message', placeholder: 'Type your message here.', value, onUpdate: Message.Changed })",
    },
    {
      id: 'with-field',
      title: 'With Field',
      code: "Field(h, { props: { described: true }, view: parts => h.div.children(\n  parts.label(FieldLabel(h, { children: ['Feedback'] })),\n  parts.control(Textarea(h, { id: 'feedback', value, onUpdate: Message.Changed, placeholder: \"What worked, what didn't?\" })),\n  parts.description(FieldDescription(h, { children: ['It grows with your text.'] })),\n) })",
    },
    {
      id: 'invalid',
      title: 'Invalid',
      code: "Textarea(h, { id: 'bio', value, invalid: true, describedBy: 'bio-error', ariaLabel: 'Bio', onUpdate: Message.Changed })\nFieldError(h, { id: 'bio-error', children: ['Write at least 20 characters'] })",
    },
    {
      id: 'disabled',
      title: 'Disabled',
      code: "Textarea(h, { id: 'comment', value: '', placeholder: 'Comments are closed.', ariaLabel: 'Comment', disabled: true })",
    },
    {
      id: 'with-a-button',
      title: 'With a button',
      code: "h.div.class('grid gap-2').children(\n  Textarea(h, { id: 'message', value, ariaLabel: 'Message', onUpdate: Message.Changed }),\n  Button(h, { children: ['Send message'], onPress: Message.Submitted() }),\n)",
    },
  ],
  'input-copy': [
    {
      id: 'basic',
      title: 'Basic',
      code: "InputCopy(h, { key: 'install', props: { id: 'install', value: installCommand } })",
    },
    {
      id: 'with-label',
      title: 'With Label',
      code: "InputCopy(h, { key: 'install', props: { id: 'install', label: 'Install command', value: installCommand } })",
    },
    {
      id: 'button-variant',
      title: 'Button Variant',
      code: "InputCopy(h, { key: 'install', props: { id: 'install', variant: 'button', value: installCommand } })",
    },
    {
      id: 'left-aligned',
      title: 'Left Aligned',
      code: "InputCopy(h, { key: 'icon', props: { id: 'icon', align: 'left', value: installCommand } })\nInputCopy(h, { key: 'button', props: { id: 'button', variant: 'button', align: 'left', value: installCommand } })",
    },
    {
      id: 'disabled',
      title: 'Disabled',
      code: "InputCopy(h, { key: 'invite', props: { id: 'invite', label: 'Invite code', value: 'ABCD-1234-EFGH', disabled: true } })",
    },
    {
      id: 'copy-callback',
      title: 'Copy Callback',
      code: "InputCopy(h, { key: 'share', props: { id: 'share', label: 'Share link', value: shareLink }, onEmit: { Copied: () => Message.Copied({ success: true }), CopyFailed: () => Message.Copied({ success: false }) } })",
    },
  ],
  'input-group': [
    {
      id: 'basic',
      title: 'Basic',
      code: "InputGroup(h, { children: [InputField(h, { id: 'search', index: 0, label: 'Search', placeholder: 'Search teamspaces...', icon: searchIcon, value, onUpdate: Message.Updated })] })",
    },
    {
      id: 'multiple-fields',
      title: 'Multiple Fields',
      code: "InputGroup(h, { children: [\n  InputField(h, { id: 'name', index: 0, label: 'Name', value: name, onUpdate: Message.NameChanged }),\n  InputField(h, { id: 'email', index: 1, label: 'Email', icon: mailIcon, value: email, onUpdate: Message.EmailChanged }),\n] })",
    },
    {
      id: 'error-state',
      title: 'Error State',
      code: "InputGroup(h, { children: [InputField(h, { id: 'email', index: 0, label: 'Email', icon: mailIcon, value, error: 'Please enter a valid email address.', onUpdate: Message.Updated })] })",
    },
  ],
  checkbox: [
    {
      id: 'basic',
      title: 'Basic',
      code: `Field(h, {
  key: 'terms', orientation: 'horizontal', props: { id: 'terms' },
  view: () => [
    Checkbox(h, {
      key: 'terms', props: { id: 'terms', label: 'Accept terms and conditions', externalLabel: true, checked },
      onEmit: { ChangeRequested: ({ checked }) => Message.Checked({ checked }) },
    }),
    FieldLabel(h, { htmlFor: 'terms', children: ['Accept terms and conditions'] }),
  ],
})`,
    },
    {
      id: 'with-a-description',
      title: 'With a description',
      code: `Field(h, {
  key: 'updates', orientation: 'horizontal', props: { id: 'updates' },
  view: () => [
    Checkbox(h, {
      key: 'updates',
      props: { id: 'updates', label: 'Product updates', externalLabel: true, checked, describedBy: 'updates-description' },
      onEmit: { ChangeRequested: ({ checked }) => Message.Checked({ checked }) },
    }),
    FieldContent(h, { children: [
      FieldLabel(h, { htmlFor: 'updates', children: ['Product updates'] }),
      FieldDescription(h, { id: 'updates-description', children: ['One email a month, never more.'] }),
    ] }),
  ],
})`,
    },
    {
      id: 'invalid-and-disabled',
      title: 'Invalid and disabled',
      code: `Field(h, {
  key: 'consent', orientation: 'horizontal', props: { id: 'consent', invalid: true },
  view: () => [
    Checkbox(h, {
      key: 'consent',
      props: { id: 'consent', label: 'I agree to the code of conduct', externalLabel: true, checked, invalid: true, describedBy: 'consent-error' },
      onEmit: { ChangeRequested: ({ checked }) => Message.Checked({ checked }) },
    }),
    FieldContent(h, { children: [
      FieldLabel(h, { htmlFor: 'consent', children: ['I agree to the code of conduct'] }),
      FieldError(h, { id: 'consent-error', children: ['Required to join the event'] }),
    ] }),
  ],
})
Field(h, {
  key: 'locked', orientation: 'horizontal', props: { id: 'locked', disabled: true },
  view: () => [
    Checkbox(h, { key: 'locked', props: { id: 'locked', label: 'Managed by your admin', externalLabel: true, checked: true, disabled: true } }),
    FieldLabel(h, { htmlFor: 'locked', children: ['Managed by your admin'] }),
  ],
})`,
    },
  ],
  'checkbox-group': [
    {
      id: 'basic',
      title: 'Basic',
      code: "CheckboxGroup(h, { key: 'fruit', id: 'fruit', label: 'Fruit', value, items: ['Apples', 'Bananas', 'Cherries', 'Dates'].map(label => ({ value: label.toLowerCase(), label })), onChangeRequested: value => Message.Changed({ value }) })",
    },
  ],
  'radio-group': [
    {
      id: 'basic',
      title: 'Basic',
      code: "RadioGroup(h, { key: 'options', props: { id: 'options', name: 'options', label: 'Options', value, items: [{ value: 'a', label: 'Option A' }, { value: 'b', label: 'Option B' }, { value: 'c', label: 'Option C' }] }, onEmit: { ChangeRequested: Message.Selected } })",
    },
  ],
  switch: [
    {
      id: 'basic',
      title: 'Basic',
      code: "Switch(h, { key: 'notifications', props: { id: 'notifications', label: 'Notifications', checked }, onEmit: Message.Changed })",
    },
    {
      id: 'disabled',
      title: 'Disabled',
      code: "Switch(h, { key: 'disabled', props: { id: 'disabled', label: 'Disabled option', checked: false, disabled: true } })",
    },
  ],
  slider: [
    {
      id: 'compact',
      title: 'Compact',
      code: "Slider(h, { key: 'value', label: 'Value', valueLabel: '', valuePosition: 'left', variant: 'compact', value, onMoved })",
    },
    {
      id: 'range',
      title: 'Range',
      description: 'Pick the start of a range and move across either month to preview the end.',
      code: "Slider(h, { key: 'range', label: 'Range', valueLabel: '', valuePosition: 'left', variant: 'compact', value: [25, 75], thumbLabels: ['Minimum', 'Maximum'], onMoved })",
    },
    {
      id: 'steps',
      title: 'Steps',
      code: "Slider(h, { key: 'steps25', label: 'Steps of 25', valuePosition: 'left', showSteps: true, step: 25, value, onMoved })\nSlider(h, { key: 'steps10', label: 'Steps of 10', valuePosition: 'left', showSteps: true, step: 10, value, onMoved })",
    },
    {
      id: 'non-uniform-steps',
      title: 'Non-uniform Steps',
      code: "Slider(h, { key: 'rating', label: 'Rating', valuePosition: 'left', steps: [0.1, 0.5, 0.7, 1.1, 1.3], showSteps: true, value, formatValue: value => `${value} A`, onMoved })",
    },
    {
      id: 'value-display',
      title: 'Value Display',
      code: "Slider(h, { key: 'volume', label: 'Volume', value, valuePosition: 'left', onMoved })\nSlider(h, { key: 'right', label: 'Volume', value, valuePosition: 'right', onMoved })\nSlider(h, { key: 'tooltip', label: 'Value', value, valuePosition: 'tooltip', onMoved })",
    },
    {
      id: 'format',
      title: 'Format',
      code: "Slider(h, { key: 'opacity', label: 'Opacity', valuePosition: 'left', variant: 'compact', value, formatValue: value => `${value}%`, onMoved })",
    },
    {
      id: 'disabled',
      title: 'Disabled',
      code: "Slider(h, { key: 'disabled', label: 'Disabled slider', valueLabel: '', valuePosition: 'left', variant: 'compact', value: 50, disabled: true, onMoved })",
    },
    {
      id: 'default',
      title: 'Default',
      code: "Slider(h, { key: 'roundness', label: 'Roundness', variant: 'pips', value, min: 0, max: 4, onMoved })",
    },
    {
      id: 'scrubber',
      title: 'Default — Scrubber',
      code: "Slider(h, { key: 'volume', label: 'Volume', variant: 'scrubber', value, formatValue: value => `${value}%`, onMoved })",
    },
    {
      id: 'default-format',
      title: 'Default — Format',
      code: "Slider(h, { key: 'quality', label: 'Quality', variant: 'pips', value, min: 0, max: 4, formatValue: value => ['Off', 'Low', 'Medium', 'High', 'Ultra'][value] ?? String(value), onMoved })",
    },
    {
      id: 'default-disabled',
      title: 'Default — Disabled',
      code: "Slider(h, { key: 'roundness', label: 'Roundness', variant: 'pips', value: 2, min: 0, max: 4, disabled: true, onMoved })",
    },
  ],
  combobox: [
    { id: 'playground', title: 'Playground' },
    {
      id: 'basic',
      title: 'Basic',
      code: "Combobox(h, { key: 'framework', ariaLabel: 'Framework', props: { open, inputValue, value, items }, onEmit: { RequestedOpen: () => Message.OpenChanged({ open: true }), RequestedClose: () => Message.OpenChanged({ open: false }), RequestedInputValue: Message.Typed, Picked: ({ value }) => Message.Picked({ value: typeof value === 'string' ? [value] : value ?? [] }), Settled: () => undefined } })",
    },
    {
      id: 'with-icons',
      title: 'With icons',
      code: "Combobox(h, { key: 'framework', ariaLabel: 'Framework', leading: searchIcon, renderIcon: item => icons[item.value], props: { open, inputValue, value, items }, onEmit: { RequestedOpen: () => Message.OpenChanged({ open: true }), RequestedClose: () => Message.OpenChanged({ open: false }), RequestedInputValue: Message.Typed, Picked: ({ value }) => Message.Picked({ value: typeof value === 'string' ? [value] : value ?? [] }), Settled: () => undefined } })",
    },
    {
      id: 'multiple-selection',
      title: 'Multiple selection',
      code: "Combobox(h, { key: 'framework', ariaLabel: 'Framework', props: { open, inputValue, value, items, multiple: true }, onEmit: { RequestedOpen: () => Message.OpenChanged({ open: true }), RequestedClose: () => Message.OpenChanged({ open: false }), RequestedInputValue: Message.Typed, Picked: ({ value }) => Message.Picked({ value: typeof value === 'string' ? [value] : value ?? [] }), Settled: () => undefined } })",
    },
    {
      id: 'create-from-the-query',
      title: 'Create from the query',
      code: "Combobox(h, { key: 'framework', ariaLabel: 'Framework', props: { open, inputValue, value, items, multiple: true, filteredItems: filteredItemsWithCreateRow }, onEmit: { RequestedOpen: () => Message.OpenChanged({ open: true }), RequestedClose: () => Message.OpenChanged({ open: false }), RequestedInputValue: Message.Typed, Picked: ({ value }) => Message.Picked({ value: typeof value === 'string' ? [value] : value ?? [] }), Settled: () => undefined } })",
    },
    {
      id: 'hide-picked-rows',
      title: 'Hide picked rows',
      code: "Combobox(h, { key: 'framework', ariaLabel: 'Framework', props: { open, inputValue, value, items, multiple: true, filteredItems: items.filter(item => !value.includes(item.value)) }, onEmit: { RequestedOpen: () => Message.OpenChanged({ open: true }), RequestedClose: () => Message.OpenChanged({ open: false }), RequestedInputValue: Message.Typed, Picked: ({ value }) => Message.Picked({ value: typeof value === 'string' ? [value] : value ?? [] }), Settled: () => undefined } })",
    },
    {
      id: 'variants',
      title: 'Variants',
      code: "Combobox(h, { key: 'framework', ariaLabel: 'Framework', variant: 'borderless', props: { open, inputValue, value, items }, onEmit: { RequestedOpen: () => Message.OpenChanged({ open: true }), RequestedClose: () => Message.OpenChanged({ open: false }), RequestedInputValue: Message.Typed, Picked: ({ value }) => Message.Picked({ value: typeof value === 'string' ? [value] : value ?? [] }), Settled: () => undefined } })",
    },
    {
      id: 'long-list',
      title: 'Long list',
      code: "Combobox(h, { key: 'framework', ariaLabel: 'Framework', props: { open, inputValue, value, items }, onEmit: { RequestedOpen: () => Message.OpenChanged({ open: true }), RequestedClose: () => Message.OpenChanged({ open: false }), RequestedInputValue: Message.Typed, Picked: ({ value }) => Message.Picked({ value: typeof value === 'string' ? [value] : value ?? [] }), Settled: () => undefined } })",
    },
    {
      id: 'error-disabled',
      title: 'Error & disabled',
      code: "Combobox(h, { key: 'framework', ariaLabel: 'Framework', error: 'Pick a framework to continue.', props: { open, inputValue, value, items }, onEmit: { RequestedOpen: () => Message.OpenChanged({ open: true }), RequestedClose: () => Message.OpenChanged({ open: false }), RequestedInputValue: Message.Typed, Picked: ({ value }) => Message.Picked({ value: typeof value === 'string' ? [value] : value ?? [] }), Settled: () => undefined } })",
    },
  ],
  calendar: [
    {
      id: 'playground',
      title: 'Playground',
      code: "RangeCalendar(h, { key: 'calendar', month, today, months: 2, orientation: 'auto', value: range, onPicked, onRequestedMonth })",
    },
    {
      id: 'single',
      title: 'Single',
      description:
        'Click a day, or use the arrow keys and press Enter. Page Up and Page Down change the month.',
      code: "Calendar(h, { key: 'calendar', month, today, value, onPicked, onRequestedMonth })",
    },
    {
      id: 'range',
      title: 'Range',
      description: 'Pick the start of a range and move across either month to preview the end.',
      code: "RangeCalendar(h, { key: 'range', month, today, months: 2, orientation: 'horizontal', value: range, onPicked, onRequestedMonth })",
    },
    {
      id: 'stacked-months',
      title: 'Stacked months',
      description: 'Stack two months under a shared weekday row.',
      code: "RangeCalendar(h, { key: 'range', month, today, months: 2, orientation: 'vertical', value: range, onPicked, onRequestedMonth })",
    },
    {
      id: 'booked-and-unavailable',
      title: 'Booked and unavailable',
      description: 'Booked days are struck through and a range cannot cross them. Past days fade.',
      code: "RangeCalendar(h, { key: 'booked', month, today, min: today, value: range, booked: date => bookedDates.includes(DateTime.formatIsoDate(date)), onPicked, onRequestedMonth })",
    },
    {
      id: 'weekdays-only',
      title: 'Weekdays only',
      description: 'The unavailable rule limits this example to weekdays.',
      code: "Calendar(h, { key: 'weekdays', month, today, value, unavailable: date => [0, 6].includes(DateTime.getPartUtc(date, 'weekDay')), onPicked, onRequestedMonth })",
    },
    {
      id: 'cell-size',
      title: 'Cell size',
      description: 'Larger cells have room for a nightly rate below each day.',
      code: "Calendar(h, { key: 'calendar', month, today, value, onPicked, onRequestedMonth, cellSize: 56, dayDetail: date => `$${rateFor(date)}` })",
    },
    {
      id: 'week-numbers',
      title: 'Week numbers',
      description: 'ISO week numbers with weeks starting on Monday.',
      code: "Calendar(h, { key: 'weeks', month, today, value, showWeekNumber: true, onPicked, onRequestedMonth })",
    },
  ],
  'date-picker': [
    {
      id: 'playground',
      title: 'Playground',
      code: "DatePicker(h, { key: 'event', variant: 'ghost', label: 'Date', value, open, month, today, months: 2, timeRange, onTimeRangeChange, onPicked, onRequestedMonth, onRequestedOpen })",
    },
    {
      id: 'date',
      title: 'Date',
      description: 'Opens on the selected day or today. Choosing a day closes the picker.',
      code: "DatePicker(h, { key: 'date', label: 'Date', value, open, month, today, onPicked, onRequestedMonth, onRequestedOpen })",
    },
    {
      id: 'range-with-presets',
      title: 'Range with presets',
      description:
        'Pick a start and an end, or choose a preset. Escape restores the previous range.',
      code: "RangeDatePicker(h, { key: 'range', props: { label: 'Report dates', value: range, open, today, variant: 'outline', presets, commitOnSelection: true }, onEmit })",
    },
    {
      id: 'date-and-time',
      title: 'Date and time',
      description:
        'Type a time or use the arrow keys to choose a slot. The end list shows the duration from the start.',
      code: "DatePicker(h, { key: 'event', variant: 'ghost', label: 'Event date', value, open, month, today, timeRange, onTimeRangeChange, onPicked, onRequestedMonth, onRequestedOpen })",
    },
    {
      id: 'single-time',
      title: 'Single time',
      description: 'Use time for one time and step to set the minutes between slots.',
      code: "DatePicker(h, { key: 'deadline', variant: 'outline', label: 'Deadline', value, open, month, today, time, step: 30, onTimeChange, onPicked, onRequestedMonth, onRequestedOpen })",
    },
    {
      id: 'booked-days',
      title: 'Booked days',
      description: 'Pass booked and min to mark booked nights and disable past days.',
      code: "RangeDatePicker(h, { key: 'stay', props: { label: 'Stay', placeholder: 'Check in → check out', value: stay, open, today, min: today, booked, commitOnSelection: true }, onEmit })",
    },
  ],
  'color-picker': [
    {
      id: 'default',
      title: 'Default',
      description:
        'The screen eyedropper appears in browsers that expose the native EyeDropper API on secure pages.',
      code: "ColorPicker(h, { key: 'color', props: { id: 'color', value, format: 'hex' }, onEmit: { ChangeRequested: Message.Changed, FormatChangeRequested: Message.FormatChanged, Committed: ({ hex }) => Message.Committed({ hex }) } })",
    },
    {
      id: 'popover',
      title: 'Popover',
      code: "ColorPickerPopover(h, { key: 'fill', props: { id: 'fill', value, open, triggerLabel: 'Fill' }, onEmit })",
    },
    {
      id: 'with-swatches',
      title: 'With Swatches',
      code: "ColorPicker(h, { key: 'picker', props: { id: 'picker', value, format, swatches: ['#000000', '#FFFFFF', '#FF3B30', '#F0F0F0', '#E5E5E5', '#D0D0D0', 'rgba(0,0,0,0.5)'] }, onEmit })",
    },
    {
      id: 'oklch-format',
      title: 'OKLCH Format',
      code: "ColorPicker(h, { key: 'color', props: { id: 'color', value, format: 'oklch' }, onEmit })",
    },
    {
      id: 'controlled',
      title: 'Controlled',
      code: "ColorPicker(h, { key: 'color', props: { id: 'color', value, format }, onEmit: { ChangeRequested: Message.Changed, Committed: ({ hex }) => Message.Committed({ hex }), FormatChangeRequested: Message.FormatChanged } })\nh.output.attr('aria-label', 'Current color').children('Current: ', value)",
    },
    {
      id: 'removable-trigger',
      title: 'Removable Trigger',
      code: "ColorPickerPopover(h, { key: 'fill', props: { id: 'fill', value, open, triggerLabel: 'Fill', triggerShowRemove: true }, onEmit })",
    },
  ],
} as const
