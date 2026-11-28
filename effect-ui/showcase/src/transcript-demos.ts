import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { ChatMessage } from '@effect-ui-visuals/fluid/chat-message'
import { Schema } from 'effect'
import { Appearance } from './preferences'
import mickaPortrait from './assets/micka.png'

export const ChatVariant = Schema.Literals(['conversation', 'roles', 'attachments'])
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
    const actions = (from: 'user' | 'assistant') =>
      h.span.class('flex gap-0.5').children(
        Button<typeof Message.Type>(h, {
          variant: 'ghost',
          buttonSize: 'icon-sm',
          shape,
          ariaLabel: 'Copy message',
          children: [icon('M9 9h13v13H9zM5 15H2V2h13v3')],
        }),
        Button<typeof Message.Type>(h, {
          variant: 'ghost',
          buttonSize: 'icon-sm',
          shape,
          ariaLabel: from === 'user' ? 'Edit message' : 'Regenerate response',
          children: [
            icon(
              from === 'user' ? 'm16 3 5 5-13 13H3v-5ZM14 5l5 5' : 'M3 11a9 9 0 1 1 2.8 7M3 3v8h8',
            ),
          ],
        }),
      )
    return h.div.class('w-full max-w-xl flex flex-col gap-2').children(
      variant === 'conversation' &&
        conversation.map((message, index) =>
          ChatMessage<typeof Message.Type>(h, {
            id: 'conversation-' + index,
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
              .class('size-16 object-cover rounded-lg'),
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
      variant === 'conversation' &&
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
      variant === 'conversation' &&
        Button<typeof Message.Type>(h, {
          shape,
          buttonSize: size,
          variant: 'secondary',
          children: [added ? 'Reset conversation' : 'Add message'],
          onPress: added ? Message.Reset() : Message.Added(),
        }),
    )
  },
})
