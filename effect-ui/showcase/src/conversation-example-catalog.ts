/** Section order from Fluid React 1f716642; unsupported source contracts are recorded in the parity audit. */
export const conversationExamples = {
  'input-message': [
    {
      id: 'basic',
      title: 'Basic',
      code: `InputMessage(h, { key: 'composer',
  props: { id: 'composer', value: model.draft },
  onEmit: (event) => Message.Composer({ event }),
})`,
    },
    {
      id: 'suggestions',
      title: 'Suggestions',
      code: `InputMessage(h, { key: 'composer',
  props: { id: 'composer', value: model.draft,
    placeholderSuggestion: 'Why is every other input box so stiff?',
    suggestions: ['What is Fluid Functionalism about?', 'Install the InputMessage component in my project'],
  }, onEmit: (event) => Message.Composer({ event }),
})`,
    },
    {
      id: 'attachments',
      title: 'Attachments',
      description:
        'Controlled attachment metadata and removal; thumbnail and floating transcript motion remain an explicit migration gap.',
    },
    {
      id: 'queued',
      title: 'Queued messages',
      description:
        'Stream, queue, edit, reorder, remove and stop. Queue dispatch remains caller-owned.',
    },
    {
      id: 'left-slot',
      title: 'Left Slot Only',
      code: `InputMessageWithActions(h, { key: 'composer',
  props: { id: 'composer', value: model.draft },
  slots: { left: Button(h, { variant: 'ghost', buttonSize: 'icon-sm', ariaLabel: 'Attach', children: [plusIcon] }) },
  onEmit: (event) => Message.Composer({ event }),
})`,
    },
    {
      id: 'right-slot',
      title: 'Right Slot Only',
      code: `InputMessageWithActions(h, { key: 'composer',
  props: { id: 'composer', value: model.draft },
  slots: { right: Button(h, { variant: 'ghost', buttonSize: 'sm', children: ['Sonnet 4.6'], trailingIcon: chevronDown }) },
  onEmit: (event) => Message.Composer({ event }),
})`,
    },
    { id: 'send-handler', title: 'Send Handler' },
    {
      id: 'disabled',
      title: 'Disabled',
      code: `InputMessage(h, { key: 'composer',
  props: { id: 'composer', value: 'This composer is disabled', disabled: true },
  onEmit: () => undefined,
})`,
    },
  ],
  'chat-message': [
    { id: 'conversation', title: 'Conversation' },
    {
      id: 'roles',
      title: 'Roles',
      code: `h.div.class('flex flex-col gap-2').children(
  ChatMessage(h, { id: 'user', from: 'user', animate: false, children: 'Right-aligned accent bubble.' }),
  ChatMessage(h, { id: 'assistant', from: 'assistant', animate: false, children: 'Left-aligned, no background.' }),
)`,
    },
    { id: 'attachments', title: 'Attachments' },
  ],
  'thinking-indicator': [
    {
      id: 'basic',
      title: 'Basic',
      code: `ThinkingIndicator(h, { key: 'thinking', props: { id: 'thinking' } })`,
    },
  ],
  'thinking-steps': [
    {
      id: 'basic',
      title: 'Basic',
      description:
        'Controlled disclosure with nested details. The upstream timeline/status/trace API is not yet ported.',
    },
    { id: 'images', title: 'With Images' },
  ],
  'ask-user-questions': [
    { id: 'multiple', title: 'Multiple questions' },
    { id: 'multi-select', title: 'Multi-select' },
    { id: 'other', title: 'With other' },
    { id: 'free-text', title: 'Free text' },
    { id: 'validation', title: 'Free text validation' },
    { id: 'skippable', title: 'Skippable' },
    { id: 'stacked', title: 'Stacked layout' },
    {
      id: 'controlled',
      title: 'Controlled',
      code: `AskUserQuestions(h, { key: 'questions',
  props: { id: 'questions', questions, currentIndex: model.index, answers: model.answers },
  onEmit: { AnswersChanged: Message.AnswersChanged, CurrentIndexChanged: Message.IndexChanged,
    Completed: Message.Completed, Skipped: () => undefined },
})`,
    },
  ],
  'code-block': [
    {
      id: 'basic',
      title: 'Basic',
      code: `CodeBlock(h, { id: 'source', language: 'tsx', code: source })
CodeBlock(h, { id: 'numbered', title: 'greeting.tsx', code: source, lineNumbers: true })`,
    },
    {
      id: 'highlighted',
      title: 'Highlighted',
      description:
        'The component ships no highlighter. Pass colored markup as children; code remains the plain text copied by the button.',
    },
    {
      id: 'output',
      title: 'Output',
      code: `CodeBlock(h, { id: 'output', code: stdout, wrap: true, maxHeight: 160, hideHeader: true })`,
    },
  ],
}
