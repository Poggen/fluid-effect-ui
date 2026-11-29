/** Section order from Fluid React 1f716642; unsupported source contracts are recorded in the parity audit. */
import type { DocExample } from './component-docs'

export const conversationExamples = {
  'input-message': [
    {
      id: 'basic',
      title: 'Basic',
      layout: 'full',
      code: `InputMessage(h, { key: 'composer',
  props: { id: 'composer', value: model.draft },
  onEmit: (event) => Message.Composer({ event }),
})`,
    },
    {
      id: 'suggestions',
      title: 'Suggestions',
      layout: 'full',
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
      layout: 'full',
      description:
        'Caller-owned attachment previews, a keyboard-accessible picker, and a transcript that retains sent messages.',
    },
    {
      id: 'queued',
      title: 'Queued messages',
      layout: 'full',
      description:
        'Stream, queue, edit, reorder, remove and stop. Queue dispatch remains caller-owned.',
    },
    {
      id: 'transcript',
      title: 'Transcript',
      layout: 'full',
      description:
        'Send a message to try a streaming reply, then scroll away and jump back to the latest line.',
    },
    {
      id: 'left-slot',
      title: 'Left Slot Only',
      layout: 'full',
      code: `InputMessageWithActions(h, { key: 'composer',
  props: { id: 'composer', value: model.draft },
  slots: { left: Button(h, { variant: 'ghost', buttonSize: 'icon-sm', ariaLabel: 'Attach', children: [plusIcon] }) },
  onEmit: (event) => Message.Composer({ event }),
})`,
    },
    {
      id: 'right-slot',
      title: 'Right Slot Only',
      layout: 'full',
      code: `InputMessageWithActions(h, { key: 'composer',
  props: { id: 'composer', value: model.draft },
  slots: { right: Button(h, { variant: 'ghost', buttonSize: 'sm', children: ['Sonnet 4.6'], trailingIcon: chevronDown }) },
  onEmit: (event) => Message.Composer({ event }),
})`,
    },
    { id: 'send-handler', title: 'Send Handler', layout: 'full' },
    {
      id: 'disabled',
      title: 'Disabled',
      layout: 'full',
      code: `InputMessage(h, { key: 'composer',
  props: { id: 'composer', value: 'This composer is disabled', disabled: true },
  onEmit: () => undefined,
})`,
    },
  ],
  'chat-message': [
    { id: 'conversation', title: 'Conversation', layout: 'full' },
    {
      id: 'roles',
      title: 'Roles',
      layout: 'full',
      code: `h.div.class('flex flex-col gap-2').children(
  ChatMessage(h, { id: 'user', from: 'user', animate: false, children: 'Right-aligned accent bubble.' }),
  ChatMessage(h, { id: 'assistant', from: 'assistant', animate: false, children: 'Left-aligned, no background.' }),
)`,
    },
    { id: 'attachments', title: 'Attachments', layout: 'full' },
    { id: 'entrance', title: 'Entrance motion', layout: 'full' },
  ],
  'thinking-indicator': [
    {
      id: 'basic',
      title: 'Basic',
      code: `ThinkingIndicator(h, { key: 'thinking', props: { id: 'thinking' } })`,
    },
  ],
  'thinking-steps': [
    { id: 'basic', title: 'Basic', layout: 'full' },
    { id: 'minimal', title: 'Minimal', layout: 'full' },
    { id: 'streaming', title: 'Streaming', layout: 'full' },
    { id: 'streaming-text', title: 'Streaming Text', layout: 'full' },
    { id: 'images', title: 'With Images', layout: 'full' },
    { id: 'full', title: 'Full Example', layout: 'full' },
    { id: 'trace', title: 'Reasoning, tools and plans', layout: 'full' },
  ],
  'ask-user-questions': [
    { id: 'multiple', title: 'Multiple questions', layout: 'full' },
    { id: 'multi-select', title: 'Multi-select', layout: 'full' },
    { id: 'other', title: 'With other', layout: 'full' },
    { id: 'free-text', title: 'Free text', layout: 'full' },
    { id: 'validation', title: 'Free text validation', layout: 'full' },
    { id: 'skippable', title: 'Skippable', layout: 'full' },
    { id: 'chip-left', title: 'Chip on left', layout: 'full' },
    { id: 'stacked', title: 'Stacked layout', layout: 'full' },
    {
      id: 'controlled',
      title: 'Controlled',
      layout: 'full',
      code: `AskUserQuestions(h, { key: 'questions',
  props: { id: 'questions', questions, advanceOnSelect: true, currentIndex: model.index, answers: model.answers, },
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
} satisfies Readonly<Record<string, readonly DocExample[]>>
