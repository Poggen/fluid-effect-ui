/* @license Showcase fixtures adapted from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { Mount } from '@effect/ui'
import { MessageFile, type QueuedMessage } from '@effect-ui-visuals/fluid/input-message'
import { Effect, Queue, Schema, Stream } from 'effect'

export const Turn = Schema.Struct({
  id: Schema.String,
  text: Schema.String,
  files: Schema.Array(MessageFile),
  from: Schema.Literals(['user', 'assistant']),
})
export type Turn = typeof Turn.Type
export const seedQueueTranscript: readonly Turn[] = [
  { id: 'first-message', text: 'Help me polish the dashboard design', files: [], from: 'user' },
]
export const transcriptHistory: readonly Turn[] = [
  { id: 'h1', from: 'user', files: [], text: 'Why do chat apps scroll so badly?' },
  {
    id: 'h2',
    from: 'assistant',
    files: [],
    text: 'Mostly because the page has two jobs that pull against each other. It has to keep up with text that is still arriving, and it has to stay still while you read.',
  },
  { id: 'h3', from: 'user', files: [], text: 'What does a good one do?' },
  {
    id: 'h4',
    from: 'assistant',
    files: [],
    text: 'It follows the reply only while you are at the bottom. The moment you scroll up it lets go, and it gives you one button to come back.',
  },
]
const transcriptReply =
  'Your message moves to the top of the view, with a sliver of the last reply above it so you keep your place. The answer then grows underneath without pushing anything. Once it is longer than the view, the page starts following it, and it keeps following until you scroll away. Scroll up now and the text keeps arriving, but the view stays where you put it. The button brings you back to the latest line.'
export const replyFor = (queued: boolean, turns: readonly Turn[]) =>
  (queued
    ? `Replying to “${turns.at(-1)?.text ?? ''}”. Here's a fuller answer that streams in a word at a time so you can watch the queue release the next message.`
    : transcriptReply
  ).split(' ')

export const newReply = (turnId: string) => ({ id: 'reply-' + turnId, ticks: 0, paused: false })

export function completeReply(
  model: {
    readonly sent: readonly Turn[]
    readonly queue: readonly QueuedMessage[]
    readonly reply: { readonly id: string }
  },
  text: string,
) {
  const assistant: Turn = { id: model.reply.id, from: 'assistant', text, files: [] }
  const [first, ...rest] = model.queue
  return first
    ? {
        sent: model.sent.concat(assistant, { ...first, from: 'user' }),
        queue: rest,
        reply: newReply(first.id),
      }
    : {
        sent: model.sent.concat(assistant),
        queue: model.queue,
        reply: null,
        queueVisibility: 'closed' as const,
      }
}

export const ObserveTranscript = Mount.makeStream(
  'Showcase.ComposerTranscriptScroll',
  { args: { anchor: Schema.String, jump: Schema.Natural } },
  (node: HTMLElement, initial, changes) =>
    Stream.callback<boolean>((queue) =>
      Effect.gen(function* () {
        let args = initial
        let following = true
        const atEnd = () => node.scrollHeight - node.clientHeight - node.scrollTop <= 4
        const onScroll = () => {
          following = atEnd()
          Queue.offerUnsafe(queue, following)
        }
        const observer = new MutationObserver(() => {
          if (following) node.scrollTop = node.scrollHeight
        })
        node.addEventListener('scroll', onScroll, { passive: true })
        observer.observe(node, { childList: true, subtree: true, characterData: true })
        yield* Effect.addFinalizer(() =>
          Effect.sync(() => {
            observer.disconnect()
            node.removeEventListener('scroll', onScroll)
          }),
        )
        yield* Stream.runForEach(changes, (next) =>
          Effect.sync(() => {
            if (next.jump !== args.jump) {
              following = true
              node.scrollTop = node.scrollHeight
            } else if (next.anchor !== args.anchor) {
              const anchor = node.querySelector<HTMLElement>('[data-turn="' + next.anchor + '"]')
              if (anchor)
                node.scrollTop +=
                  anchor.getBoundingClientRect().top - node.getBoundingClientRect().top - 12
            }
            args = next
          }),
        ).pipe(Effect.forkScoped)
      }),
    ),
)
