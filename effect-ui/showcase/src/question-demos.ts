import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { AskAnswers, AskUserQuestions } from '@effect-ui-visuals/fluid/ask-user-questions'
import { Button } from '@effect-ui-visuals/fluid/button'
import { CommandMenu } from '@effect-ui-visuals/fluid/command-menu'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const Questions = UiSchema.TaggedEnum({ Completed: { answers: AskAnswers }, Reset: {} })
export const QuestionDemos = Html.component({
  name: 'Showcase.QuestionDemos',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Struct({ answers: Schema.NullOr(AskAnswers), attempt: Schema.Natural }),
  message: Questions,
}).make({
  init: () => ({ answers: null, attempt: 0 }),
  update: {
    Completed: ($, { answers }) => $.evolve({ answers }),
    Reset: ($) => $.evolve({ answers: null, attempt: $.model.attempt + 1 }),
  },
  view: (h, { answers, attempt }) => {
    const { shape, size } = h.props.appearance
    return answers === null
      ? AskUserQuestions(h, {
          key: String(attempt),
          props: {
            id: 'workspace-questions',
            shape,
            size,
            questions: [
              {
                id: 'view',
                title: 'Which view should open first?',
                options: [
                  { id: 'overview', title: 'Overview' },
                  { id: 'reports', title: 'Reports' },
                ],
                skippable: false,
              },
              {
                id: 'notifications',
                title: 'What notifications do you want?',
                multiSelect: true,
                allowOther: true,
                options: [
                  { id: 'email', title: 'Email' },
                  { id: 'in-app', title: 'In-app' },
                ],
              },
              {
                id: 'name',
                title: 'What is the workspace name?',
                freeText: true,
                freeTextMultiline: false,
              },
            ],
          },
          onEmit: {
            Completed: Questions.Completed,
            AnswersChanged: () => undefined,
            CurrentIndexChanged: () => undefined,
            Skipped: () => undefined,
          },
        })
      : h.div.class('space-y-4').children(
          h.p.attr('role', 'status').children('Answers saved'),
          Button(h, {
            variant: 'secondary',
            shape,
            buttonSize: size,
            children: ['Start over'],
            onPress: Questions.Reset(),
          }),
        )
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
