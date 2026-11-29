/* @license Showcase fixtures adapted from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { Mount, Subscription, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { ChatMessage } from '@effect-ui-visuals/fluid/chat-message'
import { ThinkingIndicator } from '@effect-ui-visuals/fluid/thinking-indicator'
import { Button } from '@effect-ui-visuals/fluid/button'
import {
  InputMessageWithActions,
  MessageFile,
  QueuedMessage,
} from '@effect-ui-visuals/fluid/input-message'
import { Duration, Schema, Stream } from 'effect'
import { Appearance } from './preferences'
import {
  collapsedQueueHeight,
  floatingComposerQueue,
  FocusQueuedDraft,
  sampleFiles,
  seedQueue,
} from './composer-queue'
import {
  completeReply,
  newReply,
  ObserveTranscript,
  replyFor,
  seedQueueTranscript,
  transcriptHistory,
  Turn,
} from './composer-transcript'

export const ComposerVariant = Schema.Literals([
  'basic',
  'suggestions',
  'left-slot',
  'right-slot',
  'attachments',
  'queued',
  'transcript',
  'send-handler',
  'disabled',
])
const exampleDimensions: Record<typeof ComposerVariant.Type, string> = {
  basic: 'min-h-[280px]',
  suggestions: 'min-h-[360px]',
  'left-slot': 'min-h-[280px]',
  'right-slot': 'min-h-[280px]',
  attachments: 'min-h-[440px]',
  queued: 'min-h-[440px]',
  transcript: 'min-h-[472px]',
  'send-handler': 'min-h-[280px]',
  disabled: 'min-h-[280px]',
}

const thinkingTicks = 13
const QueueVisibility = Schema.Literals(['closed', 'hover', 'pinned', 'suppressed'])

const Message = UiSchema.TaggedEnum({
  Edited: { value: Schema.String },
  Attached: { files: Schema.Array(MessageFile) },
  Removed: { id: Schema.String },
  Sent: {
    text: Schema.String,
    files: Schema.Array(MessageFile),
    queuedId: Schema.NullOr(Schema.String),
  },
  Reset: {},
  Queued: { text: Schema.String, files: Schema.Array(MessageFile) },
  QueueEdited: { id: Schema.String },
  QueueRemoved: { id: Schema.String },
  QueueMoved: { id: Schema.String, direction: Schema.Literals([-1, 1]) },
  QueueHovered: { hovered: Schema.Boolean },
  QueueToggled: {},
  PlaybackToggled: {},
  Ticked: {},
  Stopped: {},
  TranscriptScrolled: { atEnd: Schema.Boolean },
  Jumped: {},
})
const Tick = Subscription.make(
  'Showcase.ComposerReplyTimer',
  Stream.tick(Duration.millis(45)).pipe(Stream.map(() => Message.Ticked())),
)
const initialDemo = (variant: typeof ComposerVariant.Type | undefined) => ({
  value: variant === 'disabled' ? 'This composer is disabled' : '',
  files: variant === 'attachments' ? sampleFiles : [],
  queue: variant === 'queued' ? seedQueue : [],
  sent:
    variant === 'queued' ? seedQueueTranscript : variant === 'transcript' ? transcriptHistory : [],
  reply: variant === 'queued' ? { ...newReply('first-message'), paused: true } : null,
  queueVisibility: QueueVisibility.make('closed'),
  editRevision: 0,
  atEnd: true,
  jump: 0,
  serial: 0,
})

export const ComposerDemos = Html.component({
  name: 'Showcase.ComposerDemos',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.optionalKey(ComposerVariant) }),
  model: Schema.Struct({
    value: Schema.String,
    files: Schema.Array(MessageFile),
    queue: Schema.Array(QueuedMessage),
    sent: Schema.Array(Turn),
    reply: Schema.NullOr(
      Schema.Struct({ id: Schema.String, ticks: Schema.Natural, paused: Schema.Boolean }),
    ),
    queueVisibility: QueueVisibility,
    editRevision: Schema.Natural,
    atEnd: Schema.Boolean,
    jump: Schema.Natural,
    serial: Schema.Natural,
  }),
  message: Message,
}).make({
  init: ({ props }) => initialDemo(props.variant),
  subscriptions: ({ model }) => (model.reply && !model.reply.paused ? [Tick] : []),
  update: {
    Edited: ($, { value }) => $.evolve({ value }),
    Attached: ($, { files }) =>
      $.evolve({
        files: (existing) =>
          existing.concat(
            files.map((file, index) => ({
              ...file,
              id: 'file-' + ($.model.serial + index),
            })),
          ),
        serial: (serial) => serial + files.length,
      }),
    Removed: ($, { id }) => $.evolve({ files: (files) => files.filter((file) => file.id !== id) }),
    Sent: ($, { text, files, queuedId }) =>
      $.evolve({
        value: '',
        files: [],
        sent: (messages) =>
          $.props.variant === 'attachments' ||
          $.props.variant === 'queued' ||
          $.props.variant === 'transcript' ||
          $.props.variant === 'send-handler'
            ? messages.concat([{ id: 'sent-' + $.model.serial, text, files, from: 'user' }])
            : messages,
        serial: (serial) => serial + 1,
        reply:
          $.props.variant === 'queued' || $.props.variant === 'transcript'
            ? newReply('sent-' + $.model.serial)
            : null,
        queue: (queue) => queue.filter((item) => item.id !== queuedId),
      }),
    Queued: ($, { text, files }) =>
      $.evolve({
        value: '',
        files: [],
        queue: (queue) => queue.concat([{ id: 'queued-' + $.model.serial, text, files }]),
        serial: (serial) => serial + 1,
      }),
    QueueEdited: ($, { id }) => {
      const entry = $.model.queue.find((item) => item.id === id)
      if (!entry) return $.model
      return $.evolve({
        value: entry.text,
        files: entry.files,
        editRevision: (revision) => revision + 1,
        queue: (queue) => queue.filter((item) => item.id !== id),
      })
    },
    QueueRemoved: ($, { id }) =>
      $.evolve({ queue: (queue) => queue.filter((item) => item.id !== id) }),
    QueueMoved: ($, { id, direction }) => {
      const from = $.model.queue.findIndex((item) => item.id === id)
      const to = from + direction
      const item = $.model.queue[from]
      if (!item || to < 0 || to >= $.model.queue.length) return $.model
      const queue = $.model.queue.toSpliced(from, 1).toSpliced(to, 0, item)
      return $.evolve({ queue })
    },
    QueueHovered: ($, { hovered }) => {
      const state = $.model.queueVisibility
      if (state === 'pinned' || (state === 'suppressed' && hovered)) return $.model
      return $.evolve({ queueVisibility: hovered ? 'hover' : 'closed' })
    },
    QueueToggled: ($) =>
      $.evolve({
        queueVisibility:
          $.model.queueVisibility === 'hover'
            ? 'suppressed'
            : $.model.queueVisibility === 'pinned'
              ? 'closed'
              : 'pinned',
      }),
    PlaybackToggled: ($) =>
      $.model.reply
        ? $.evolve({ reply: { ...$.model.reply, paused: !$.model.reply.paused } })
        : $.model,
    Ticked: ($) => {
      if (!$.model.reply || $.model.reply.paused) return $.model
      const reply = $.model.reply
      const ticks = reply.ticks + 1
      const words = replyFor($.props.variant === 'queued', $.model.sent)
      return ticks - thinkingTicks >= words.length
        ? $.evolve(completeReply({ ...$.model, reply }, words.join(' ')))
        : $.evolve({ reply: { ...reply, ticks } })
    },
    Stopped: ($) =>
      $.model.reply
        ? $.evolve(
            completeReply(
              { ...$.model, reply: $.model.reply },
              replyFor($.props.variant === 'queued', $.model.sent)
                .slice(0, Math.max(0, $.model.reply.ticks - thinkingTicks))
                .join(' ') || 'Stopped.',
            ),
          )
        : $.model,
    TranscriptScrolled: ($, { atEnd }) => $.evolve({ atEnd }),
    Jumped: ($) => $.evolve({ jump: (jump) => jump + 1 }),
    Reset: ($) =>
      $.evolve({
        ...initialDemo($.props.variant),
        serial: $.model.serial,
        editRevision: $.model.editRevision,
      }),
  },
  view: (h, model) => {
    const variant = h.props.variant ?? 'basic'
    const floating = variant === 'attachments' || variant === 'queued'
    const transcript = variant === 'transcript'
    const queued = variant === 'queued'
    const replyText = model.reply
      ? replyFor(queued, model.sent)
          .slice(0, Math.max(0, model.reply.ticks - thinkingTicks))
          .join(' ')
      : ''
    const turns: readonly Turn[] =
      model.reply && replyText
        ? model.sent.concat({
            id: model.reply.id,
            text: replyText,
            from: 'assistant',
            files: [],
          })
        : model.sent
    const messages = turns.map((entry) =>
      h.div
        .key(entry.id)
        .attr('data-turn', entry.id)
        .class('flex shrink-0 flex-col')
        .children(
          ChatMessage(h, {
            id: entry.id,
            from: entry.from,
            shape: h.props.appearance.shape,
            size: h.props.appearance.size,
            ...(entry.files.length > 0
              ? {
                  attachments: entry.files.map((file) =>
                    h.span
                      .key(file.id)
                      .class('block max-w-40 truncate border border-border px-2 py-1 text-xs')
                      .children(file.name),
                  ),
                }
              : {}),
            animate:
              !entry.id.startsWith('h') && entry.id !== 'first-message' && entry.from === 'user',
            children: entry.text,
          }),
        ),
    )
    const composer = InputMessageWithActions(h, {
      key: 'composer',
      props: {
        id: 'composer-' + (h.props.variant ?? 'basic'),
        value: model.value,
        files: model.files,
        queue: model.queue,
        status: model.reply ? 'streaming' : 'idle',
        supportsQueue: queued,
        supportsStop: queued || transcript,
        supportsFiles: h.props.variant === 'attachments' || h.props.variant === 'queued',
        disabled: h.props.variant === 'disabled',
        multiple: true,
        size: h.props.appearance.size,
        shape: h.props.appearance.shape,
        placeholder:
          variant === 'send-handler'
            ? 'Press Enter to send. Shift+Enter for newline.'
            : variant === 'queued'
              ? 'Send while I’m responding to queue a message…'
              : 'Ask me anything…',
        textareaLabel: 'Message',
        ...(queued
          ? {
              showQueue: false,
              fileTrigger: 'focus-only' as const,
              textareaClassName: 'max-sm:min-h-12',
            }
          : {}),
        ...(transcript ? { placeholderSuggestion: 'How does the scrolling work?' } : {}),
        ...(h.props.variant === 'suggestions'
          ? {
              placeholderSuggestion: 'Why is every other input box so stiff?',
              suggestions: [
                'What is Fluid Functionalism about?',
                'How does Micka tune the springs behind these animations?',
                'Install the InputMessage component in my project',
                'Draft a short thank-you note to Micka for the library',
              ],
            }
          : {}),
      },
      slots: {
        left:
          h.props.variant === 'left-slot'
            ? Button(h, {
                variant: 'ghost',
                buttonSize: 'icon-sm',
                ariaLabel: 'Attach',
                shape: h.props.appearance.shape,
                children: [
                  h.svg
                    .attrs({
                      width: '16',
                      height: '16',
                      viewBox: '0 0 24 24',
                      fill: 'none',
                      stroke: 'currentColor',
                      'stroke-width': '1.5',
                      'aria-hidden': 'true',
                    })
                    .children(h.path.attr('d', 'M12 5v14M5 12h14')),
                ],
              })
            : undefined,
        right:
          variant === 'right-slot'
            ? Button(h, {
                variant: 'ghost',
                buttonSize: 'sm',
                shape: h.props.appearance.shape,
                children: ['Sonnet 4.6'],
                trailingIcon: h.svg
                  .attrs({
                    width: '16',
                    height: '16',
                    viewBox: '0 0 24 24',
                    fill: 'none',
                    stroke: 'currentColor',
                    'stroke-width': '1.5',
                    'aria-hidden': 'true',
                  })
                  .children(h.path.attr('d', 'm6 9 6 6 6-6')),
              })
            : undefined,
      },
      onEmit: {
        ValueChanged: Message.Edited,
        FilesPicked: ({ files }) =>
          Message.Attached({
            files: files.map((file) => ({
              id: '',
              name: file.name,
              type: file.type,
              size: file.size,
              lastModified: file.lastModified,
            })),
          }),
        FilesRejected: () => undefined,
        RemoveFileRequested: Message.Removed,
        Sent: Message.Sent,
        QueueRequested: Message.Queued,
        Stopped: () => Message.Stopped(),
        EditQueuedRequested: Message.QueueEdited,
        RemoveQueuedRequested: Message.QueueRemoved,
        MoveQueuedRequested: Message.QueueMoved,
        Focused: () => undefined,
        Blurred: () => undefined,
      },
    })
    const frame = exampleDimensions[variant]
    const reset =
      model.sent.length > 0 &&
      Button(h, {
        variant: 'ghost',
        buttonSize: 'sm',
        shape: h.props.appearance.shape,
        children: ['Clear messages'],
        onPress: Message.Reset(),
      })
    const thinking =
      model.reply &&
      !replyText &&
      ChatMessage(h, {
        id: 'composer-thinking-message',
        from: 'assistant',
        shape: h.props.appearance.shape,
        size: h.props.appearance.size,
        animate: false,
        children: ThinkingIndicator(h, {
          key: 'thinking',
          props: { id: 'composer-thinking', showIcon: !queued, className: 'p-0' },
        }),
      })
    if (transcript)
      return h.div.class(frame + ' flex items-center justify-center p-4').children(
        h.div.class('flex h-[440px] w-full max-w-[520px] flex-col gap-3').children(
          h.div.class('relative min-h-0 flex-1').children(
            h.div
              .class(
                'absolute inset-0 flex flex-col gap-2 overflow-y-auto px-1 py-2 scrollbar-hide',
              )
              .attr('data-composer-transcript', '')
              .onMount(
                ObserveTranscript({
                  anchor: model.sent.findLast((turn) => turn.from === 'user')?.id ?? '',
                  jump: model.jump,
                }).pipe(Mount.map((atEnd) => Message.TranscriptScrolled({ atEnd }))),
              )
              .children(messages, thinking),
            !model.atEnd &&
              h.div.class('absolute inset-x-0 bottom-2 flex justify-center').children(
                Button(h, {
                  variant: 'secondary',
                  buttonSize: 'sm',
                  shape: h.props.appearance.shape,
                  children: ['Jump to latest'],
                  onPress: Message.Jumped(),
                }),
              ),
          ),
          composer,
        ),
      )
    if (floating) {
      const host = h.div.class(frame + ' flex flex-col ' + (queued ? 'gap-2' : 'gap-3') + ' p-4')
      return (
        queued ? host.onMount(FocusQueuedDraft({ revision: model.editRevision })) : host
      ).children(
        h.div.class('relative min-h-0 flex-1').children(
          h.div
            .class('absolute inset-0 flex flex-col gap-2 overflow-y-auto')
            .style({
              bottom:
                queued && model.queue.length > 0
                  ? collapsedQueueHeight(
                      model.queue.length,
                      h.props.appearance.size === 'compact',
                    ) +
                    8 +
                    'px'
                  : '0',
            })
            .children(messages, thinking, !queued && reset),
          queued &&
            h.div.class('absolute left-0 top-0 z-10 flex gap-1').children(
              Button(h, {
                variant: 'ghost',
                buttonSize: 'sm',
                shape: h.props.appearance.shape,
                children: [model.reply ? (model.reply.paused ? 'Resume' : 'Pause') : 'Reset'],
                onPress: model.reply ? Message.PlaybackToggled() : Message.Reset(),
              }),
            ),
          queued &&
            floatingComposerQueue(h, {
              id: 'floating-composer-queue',
              items: model.queue,
              appearance: h.props.appearance,
              expanded: model.queueVisibility === 'pinned' || model.queueVisibility === 'hover',
              onToggle: Message.QueueToggled(),
              onHover: (hovered) => Message.QueueHovered({ hovered }),
              onEdit: (id) => Message.QueueEdited({ id }),
              onRemove: (id) => Message.QueueRemoved({ id }),
              onMove: (id, direction) => Message.QueueMoved({ id, direction }),
            }),
        ),
        composer,
      )
    }
    return h.div
      .class(frame + ' flex items-center justify-center px-4 py-12 sm:px-8')
      .children(
        h.div
          .class('w-full min-w-0 max-w-xl flex flex-col gap-3')
          .children(
            variant === 'send-handler' && messages,
            variant === 'send-handler' && reset,
            composer,
          ),
      )
  },
})
