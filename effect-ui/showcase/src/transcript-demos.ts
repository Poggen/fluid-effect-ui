import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { ChatMessage } from '@effect-ui-visuals/fluid/chat-message'
import { Schema } from 'effect'
import { Appearance } from './preferences'
import mickaPortrait from './assets/micka.png'

export const ChatVariant = Schema.Literals([
  'conversation',
  'roles',
  'attachments',
  'entrance',
  'gallery',
])
const Message = UiSchema.TaggedEnum({ Added: {}, Reset: {} })
const conversation = [
  {
    from: 'user',
    text: 'What does “good design” actually mean? Everyone says it, no one defines it.',
    time: 'Wednesday 6:06 PM',
  },
  {
    from: 'assistant',
    text: "Good design is mostly invisible — you only notice it when it's missing. It's less about how something looks and more about how effortlessly it lets you do what you came to do.",
  },
  { from: 'user', text: 'So function over form?', time: 'Wednesday 6:07 PM' },
  {
    from: 'assistant',
    text: 'Not quite. Form is part of function — something that feels good to use is, in a real sense, working better. The split between the two is mostly a myth.',
  },
  { from: 'user', text: 'That reframes it completely.', time: 'Wednesday 6:08 PM' },
] satisfies ReadonlyArray<{ from: 'user' | 'assistant'; text: string; time?: string }>

export const ChatDemos = Html.component({
  name: 'Showcase.ChatDemos',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.optionalKey(ChatVariant) }),
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => false,
  update: { Added: ($) => $.set(true), Reset: ($) => $.set(false) },
  view: (h, added) => {
    const { size, shape } = h.props.appearance
    const variant = h.props.variant ?? 'conversation'
    if (variant === 'gallery')
      return h.div.class('flex w-full max-w-[300px] flex-col gap-1').children(
        ChatMessage(h, {
          id: 'gallery-chat-question',
          from: 'user',
          shape,
          size: 'compact',
          animate: false,
          children: 'Why is every other input box so stiff?',
        }),
        ChatMessage(h, {
          id: 'gallery-chat-answer',
          from: 'assistant',
          shape,
          size: 'compact',
          animate: false,
          children: 'Because nothing about them moves with you.',
        }),
      )
    const icon = (path: string) =>
      h.svg
        .attrs({
          width: '13',
          height: '13',
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '1.5',
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round',
          'aria-hidden': 'true',
        })
        .children(h.path.attr('d', path))
    const actionClass =
      'inline-flex size-6 items-center justify-center text-muted-foreground hover:text-foreground hover:bg-hover transition-colors duration-100 cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)] motion-reduce:transition-none'
    const buttonShape =
      shape === 'sharp' ? 'rounded-[1px]' : shape === 'pill' ? 'rounded-[20px]' : 'rounded-lg'
    const actions = (from: 'user' | 'assistant') =>
      h.span.class('contents').children(
        h.button
          .attr('type', 'button')
          .attr('aria-label', 'Copy message')
          .class(actionClass + ' ' + buttonShape)
          .children(icon('M9 9h13v13H9zM5 15H2V2h13v3')),
        h.button
          .attr('type', 'button')
          .attr('aria-label', from === 'user' ? 'Edit message' : 'Regenerate response')
          .class(actionClass + ' ' + buttonShape)
          .children(
            icon(
              from === 'user' ? 'm16 3 5 5-13 13H3v-5ZM14 5l5 5' : 'M3 11a9 9 0 1 1 2.8 7M3 3v8h8',
            ),
          ),
      )
    const isConversation = variant === 'conversation' || variant === 'entrance'
    const frame =
      variant === 'attachments'
        ? ' min-h-[200px]'
        : isConversation
          ? ' min-h-[220px]'
          : ' min-h-[160px]'
    const messages = h.div.class('w-full max-w-xl flex flex-col gap-2').children(
      isConversation &&
        conversation.map((message, index) =>
          ChatMessage<typeof Message.Type>(h, {
            id: variant + '-' + index,
            from: message.from,
            shape,
            size,
            animate: false,
            ...(message.time === undefined ? {} : { time: message.time }),
            actions: actions(message.from),
            children: message.text,
          }),
        ),
      variant === 'roles' && [
        ChatMessage<typeof Message.Type>(h, {
          id: 'role-user',
          from: 'user',
          shape,
          size,
          animate: false,
          children: 'Right-aligned accent bubble.',
        }),
        ChatMessage<typeof Message.Type>(h, {
          id: 'role-assistant',
          from: 'assistant',
          shape,
          size,
          animate: false,
          children: 'Left-aligned, no background.',
        }),
      ],
      variant === 'attachments' && [
        ChatMessage<typeof Message.Type>(h, {
          id: 'attachment-user',
          from: 'user',
          shape,
          size,
          animate: false,
          attachments: [
            h.img
              .attrs({
                src: mickaPortrait,
                alt: 'Attached micka.png',
                width: '64',
                height: '64',
              })
              .class(
                'size-16 object-cover outline-1 -outline-offset-1 outline-black/10 dark:outline-white/10 ' +
                  buttonShape,
              ),
          ],
          children: 'Can you use this as my new avatar?',
        }),
        ChatMessage<typeof Message.Type>(h, {
          id: 'attachment-assistant',
          from: 'assistant',
          shape,
          size,
          animate: false,
          children: "Looks great — it'll crop cleanly into the circle.",
        }),
      ],
      variant === 'entrance' &&
        added &&
        ChatMessage<typeof Message.Type>(h, {
          id: 'new-question',
          from: 'user',
          shape,
          size,
          time: 'Wednesday 6:09 PM',
          actions: actions('user'),
          children: 'Can I set the shape and size?',
        }),
      variant === 'entrance' &&
        Button<typeof Message.Type>(h, {
          shape,
          buttonSize: size,
          variant: 'secondary',
          children: [added ? 'Reset conversation' : 'Add message'],
          onPress: added ? Message.Reset() : Message.Added(),
        }),
    )
    if (h.props.variant === undefined) return messages
    return h.div
      .class('flex min-w-0 items-center justify-center px-4 py-12 sm:px-8' + frame)
      .children(messages)
  },
})
