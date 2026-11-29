import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import {
  AskAnswers,
  AskUserQuestion,
  AskUserQuestions,
} from '@effect-ui-visuals/fluid/ask-user-questions'
import { Button } from '@effect-ui-visuals/fluid/button'
import { CommandMenu } from '@effect-ui-visuals/fluid/command-menu'
import { Schema } from 'effect'
import { Appearance } from './preferences'
import {
  multipleQuestions,
  multiSelectQuestions,
  otherQuestions,
  freeTextQuestions,
  skipQuestions,
  chipLeftQuestions,
  galleryQuestions,
} from './question-fixtures'
import { stackedQuestions } from './question-stacked-fixture'

export const QuestionVariant = Schema.Literals([
  'multiple',
  'multi-select',
  'other',
  'free-text',
  'validation',
  'skippable',
  'stacked',
  'chip-left',
  'controlled',
  'gallery',
])
const Questions = UiSchema.TaggedEnum({
  Completed: { answers: AskAnswers },
  Changed: { answers: AskAnswers },
  Indexed: { index: Schema.Int },
  Reset: {},
})
const questionsFor = (variant: typeof QuestionVariant.Type): ReadonlyArray<AskUserQuestion> => {
  switch (variant) {
    case 'gallery':
      return galleryQuestions
    case 'multiple':
    case 'controlled':
      return multipleQuestions
    case 'multi-select':
      return multiSelectQuestions
    case 'other':
      return otherQuestions
    case 'free-text':
      return freeTextQuestions
    case 'skippable':
      return skipQuestions
    case 'chip-left':
      return chipLeftQuestions
    case 'stacked':
      return stackedQuestions
    case 'validation':
      return [
        {
          id: 'email',
          title: 'Your work email?',
          freeText: true,
          freeTextMultiline: false,
          freeTextPlaceholder: 'you@company.com',
        },
      ]
  }
}
export const QuestionDemos = Html.component({
  name: 'Showcase.QuestionDemos',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.optionalKey(QuestionVariant) }),
  model: Schema.Struct({
    answers: Schema.NullOr(AskAnswers),
    draft: AskAnswers,
    index: Schema.Int,
    attempt: Schema.Natural,
  }),
  message: Questions,
}).make({
  init: () => ({ answers: null, draft: {}, index: 0, attempt: 0 }),
  update: {
    Completed: ($, { answers }) => $.evolve({ answers }),
    Changed: ($, { answers }) => $.evolve({ draft: answers }),
    Indexed: ($, { index }) => $.evolve({ index }),
    Reset: ($) => $.evolve({ answers: null, draft: {}, index: 0, attempt: $.model.attempt + 1 }),
  },
  view: (h, { answers, draft, index, attempt }) => {
    const { shape, size } = h.props.appearance
    const variant = h.props.variant ?? 'multiple'
    const email = draft.email?.otherText?.trim() ?? ''
    const validationError =
      variant === 'validation' && email !== '' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)
        ? 'Please enter a valid email so we can reach out.'
        : undefined
    const question =
      answers === null
        ? AskUserQuestions(h, {
            key: String(attempt),
            props: {
              id: 'workspace-questions-' + variant,
              shape,
              size,
              questions: questionsFor(variant),
              ...(h.props.variant === undefined ? {} : { advanceOnSelect: true }),
              ...(variant === 'controlled' ? { answers: draft, currentIndex: index } : {}),
              ...(validationError === undefined ? {} : { validationError }),
            },
            onEmit: {
              Completed: Questions.Completed,
              AnswersChanged: Questions.Changed,
              CurrentIndexChanged: Questions.Indexed,
              Skipped: () => undefined,
            },
          })
        : h.div.class('space-y-4').children(
            h.p.attr('role', 'status').children('Answers saved'),
            h.pre.class('text-xs whitespace-pre-wrap').children(JSON.stringify(answers, null, 2)),
            Button(h, {
              variant: 'secondary',
              shape,
              buttonSize: size,
              children: ['Start over'],
              onPress: Questions.Reset(),
            }),
          )
    if (h.props.variant === undefined || variant === 'gallery') return question
    return h.div
      .class('flex min-h-[560px] items-end justify-center p-4 sm:px-8 sm:py-12')
      .children(question)
  },
})

const Commands = UiSchema.TaggedEnum({
  Queried: { query: Schema.String },
  Selected: { value: Schema.String },
})
export const CommandDemos = Html.component({
  name: 'Showcase.CommandDemos',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Struct({ query: Schema.String, selected: Schema.String }),
  message: Commands,
}).make({
  init: () => ({ query: '', selected: '' }),
  update: {
    Queried: ($, { query }) => $.evolve({ query }),
    Selected: ($, { value }) => $.evolve({ selected: value }),
  },
  view: (h, { query, selected }) =>
    h.div.class('grid gap-3').children(
      CommandMenu(h, {
        key: 'actions',
        props: {
          id: 'available-actions',
          query,
          items: [
            { value: 'New document', label: 'New document', group: 'Actions', shortcut: '⌘N' },
            { value: 'Open workspace', label: 'Open workspace', group: 'Actions', shortcut: '⌘O' },
            { value: 'Settings', label: 'Settings', group: 'Workspace' },
          ],
        },
        ariaLabel: 'Available actions',
        placeholder: 'Type a command…',
        shape: h.props.appearance.shape,
        size: h.props.appearance.size,
        onEmit: {
          RequestedInputValue: ({ inputValue }) => Commands.Queried({ query: inputValue }),
          Picked: ({ value }) =>
            typeof value === 'string' ? Commands.Selected({ value }) : undefined,
          RequestedOpen: () => undefined,
          RequestedClose: () => undefined,
          Highlighted: () => undefined,
          Settled: () => undefined,
        },
      }),
      h.output
        .class('block text-sm text-muted-foreground')
        .children(selected ? 'Selected ' + selected : ''),
    ),
})
