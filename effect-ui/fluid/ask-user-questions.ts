/* @license Derived from Fluid Functionalism 200b4534. MIT, copyright 2026 Micka Touillaud. See NOTICE. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Button } from './button.js'
import { CheckboxGroup } from './checkbox-group.js'
import { Input } from './input.js'
import { RadioGroup } from './radio-group.js'
import { Textarea } from './textarea.js'
import { cn } from './lib/utils.js'

export const AskUserQuestion = Schema.Struct({
  id: Schema.optionalKey(Schema.String),
  title: Schema.String,
  options: Schema.optionalKey(
    Schema.Array(
      Schema.Struct({
        id: Schema.optionalKey(Schema.String),
        title: Schema.String,
        description: Schema.optionalKey(Schema.String),
      }),
    ),
  ),
  multiSelect: Schema.optionalKey(Schema.Boolean),
  allowOther: Schema.optionalKey(Schema.Boolean),
  otherPlaceholder: Schema.optionalKey(Schema.String),
  skippable: Schema.optionalKey(Schema.Boolean),
  nextLabel: Schema.optionalKey(Schema.String),
  layout: Schema.optionalKey(Schema.Literals(['inline', 'stacked'])),
  freeText: Schema.optionalKey(Schema.Boolean),
  freeTextPlaceholder: Schema.optionalKey(Schema.String),
  freeTextMultiline: Schema.optionalKey(Schema.Boolean),
})
export type AskUserQuestion = typeof AskUserQuestion.Type
export const AskUserAnswer = Schema.Struct({
  questionId: Schema.String,
  selectedIds: Schema.Array(Schema.String),
  otherText: Schema.optionalKey(Schema.String),
  skipped: Schema.optionalKey(Schema.Boolean),
})
export type AskUserAnswer = typeof AskUserAnswer.Type
export const AskAnswers = Schema.Record(Schema.String, AskUserAnswer)
export type AskAnswers = typeof AskAnswers.Type
export const AskUserQuestionsProps = Schema.Struct({
  id: Schema.String,
  questions: Schema.Array(AskUserQuestion),
  currentIndex: Schema.optionalKey(Schema.Int),
  defaultCurrentIndex: Schema.optionalKey(Schema.Int),
  answers: Schema.optionalKey(AskAnswers),
  defaultAnswers: Schema.optionalKey(AskAnswers),
  validationError: Schema.optionalKey(Schema.String),
  className: Schema.optionalKey(Schema.String),
  shape: Schema.optionalKey(Schema.Literals(['sharp', 'rounded', 'pill'])),
  size: Schema.optionalKey(Schema.Literals(['default', 'compact'])),
})
export type AskUserQuestionsProps = typeof AskUserQuestionsProps.Type
export const AskUserQuestionsEvents = UiSchema.TaggedEnum({
  AnswersChanged: { answers: AskAnswers },
  CurrentIndexChanged: { index: Schema.Int },
  Completed: { answers: AskAnswers },
  Skipped: { questionId: Schema.String, index: Schema.Int },
})
const Message = UiSchema.TaggedEnum({
  Chosen: { selectedIds: Schema.Array(Schema.String) },
  Typed: { value: Schema.String },
  Advance: {},
  Back: {},
  Skip: {},
})
const Model = Schema.Struct({ index: Schema.Int, answers: AskAnswers })
function current(props: AskUserQuestionsProps, model: typeof Model.Type) {
  const index = Math.max(0, Math.min(props.currentIndex ?? model.index, props.questions.length - 1))
  const question = props.questions[index]
  const id = question?.id ?? 'q-' + index
  const answers = props.answers ?? model.answers
  const answer = answers[id] ?? { questionId: id, selectedIds: [] }
  return { index, id, question, answers, answer }
}
const hasAnswer = (answer: AskUserAnswer) =>
  answer.selectedIds.length > 0 || (answer.otherText?.trim().length ?? 0) > 0

/** Typed index and answer requests allow either local or caller-owned flow; native choice controls own input and focus. */
export const AskUserQuestions = Html.component({
  name: 'Fluid.AskUserQuestions',
  props: AskUserQuestionsProps,
  model: Model,
  message: Message,
  events: AskUserQuestionsEvents,
  restore: false,
}).make({
  init: ({ props }) => ({
    index: props.defaultCurrentIndex ?? 0,
    answers: props.defaultAnswers ?? {},
  }),
  update: ($, message) => {
    const { index, id, question, answers, answer } = current($.props, $.model)
    if (!question) return $.model
    if (message._tag === 'Chosen' || message._tag === 'Typed') {
      const next = {
        ...answers,
        [id]: {
          ...answer,
          ...(message._tag === 'Chosen'
            ? { selectedIds: message.selectedIds }
            : { otherText: message.value }),
          skipped: false,
        },
      }
      return $.set($.props.answers === undefined ? { ...$.model, answers: next } : $.model).emit(
        AskUserQuestionsEvents.AnswersChanged({ answers: next }),
      )
    }
    if (message._tag === 'Back' && index === 0) return $.model
    if (message._tag === 'Advance' && (!hasAnswer(answer) || $.props.validationError))
      return $.model
    if (message._tag === 'Skip' && question.skippable === false) return $.model
    const nextIndex = message._tag === 'Back' ? index - 1 : index + 1
    const skipped = message._tag === 'Skip'
    const nextAnswers = skipped ? { ...answers, [id]: { ...answer, skipped: true } } : answers
    let transition = $.set({
      index:
        $.props.currentIndex === undefined && nextIndex < $.props.questions.length
          ? nextIndex
          : $.model.index,
      answers: $.props.answers === undefined ? nextAnswers : $.model.answers,
    })
    if (skipped)
      transition = transition
        .emit(AskUserQuestionsEvents.AnswersChanged({ answers: nextAnswers }))
        .emit(AskUserQuestionsEvents.Skipped({ questionId: id, index }))
    return nextIndex >= $.props.questions.length
      ? transition.emit(AskUserQuestionsEvents.Completed({ answers: nextAnswers }))
      : transition.emit(AskUserQuestionsEvents.CurrentIndexChanged({ index: nextIndex }))
  },
  view: (h, model) => {
    const props = h.props
    const { index, id, question, answer } = current(props, model)
    if (!question) return h.div.id(props.id)
    const htmlId = props.id + '-' + id
    const items = (question.options ?? []).map((option, optionIndex) => ({
      value: option.id ?? 'o-' + optionIndex,
      label: option.description ? option.title + ' — ' + option.description : option.title,
    }))
    const shape = props.shape ?? 'sharp'
    const size = props.size ?? 'default'
    const draft = question.freeText && question.freeTextMultiline === false ? Input : Textarea
    return h.section
      .id(props.id)
      .attr('aria-labelledby', htmlId + '-question')
      .class(cn('w-full max-w-md space-y-4', props.className))
      .on('keydown', ({ key, ctrl, meta, composing }) =>
        !composing && key === 'Enter' && (ctrl || meta) ? Message.Advance() : undefined,
      )
      .children(
        h.div.class('flex items-center justify-between gap-3').children(
          h.h2
            .id(htmlId + '-question')
            .class('text-sm font-semibold')
            .attr('aria-live', 'polite')
            .children(question.title),
          props.questions.length > 1 &&
            h.span
              .class('text-xs text-muted-foreground tabular-nums')
              .children(`${index + 1} of ${props.questions.length}`),
        ),
        !question.freeText &&
          h.div.class(question.layout === 'stacked' ? 'grid gap-2' : 'grid').children(
            question.multiSelect
              ? CheckboxGroup(h, {
                  key: id,
                  id: htmlId + '-choices',
                  label: question.title,
                  value: answer.selectedIds,
                  items,
                  shape,
                  size,
                  onChangeRequested: (values) => Message.Chosen({ selectedIds: values }),
                })
              : RadioGroup(h, {
                  key: id,
                  props: {
                    id: htmlId + '-choices',
                    name: htmlId + '-choices',
                    label: question.title,
                    value: answer.selectedIds[0] ?? null,
                    items,
                    shape,
                    size,
                  },
                  onEmit: {
                    ChangeRequested: ({ value }) =>
                      Message.Chosen({ selectedIds: value === null ? [] : [value] }),
                  },
                }),
          ),
        (question.freeText || question.allowOther) &&
          draft(h, {
            id: htmlId + '-answer',
            ariaLabel: question.freeText ? question.title : 'Other answer',
            placeholder: question.freeText
              ? (question.freeTextPlaceholder ?? 'Type your answer…')
              : (question.otherPlaceholder ?? 'Describe in your own words…'),
            value: answer.otherText ?? '',
            shape,
            size,
            onUpdate: Message.Typed,
          }),
        props.validationError &&
          h.p
            .attr('role', 'alert')
            .class('text-sm text-destructive')
            .children(props.validationError),
        h.div.class('flex flex-wrap justify-end gap-2').children(
          index > 0 &&
            Button(h, {
              variant: 'ghost',
              children: ['Back'],
              onPress: Message.Back(),
              shape,
              buttonSize: size,
            }),
          question.skippable !== false &&
            Button(h, {
              variant: 'ghost',
              children: ['Skip'],
              onPress: Message.Skip(),
              shape,
              buttonSize: size,
            }),
          Button(h, {
            disabled: !hasAnswer(answer) || Boolean(props.validationError),
            children: [
              question.nextLabel ?? (index === props.questions.length - 1 ? 'Submit' : 'Next'),
            ],
            onPress: Message.Advance(),
            shape,
            buttonSize: size,
          }),
        ),
      )
  },
})
