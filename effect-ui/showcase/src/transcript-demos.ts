import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { ChatMessage } from '@effect-ui-visuals/fluid/chat-message'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const Message = UiSchema.TaggedEnum({ Added: {} })
export const ChatDemos = Html.component({
  name: 'Showcase.ChatDemos',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Boolean,
  message: Message,
}).make({
  init: () => false,
  update: { Added: ($) => $.set(true) },
  view: (h, added) => {
    const { size, shape } = h.props.appearance
    return h.div.class('flex flex-col gap-4').children(
      ChatMessage(h, {
        id: 'first-question',
        from: 'user',
        shape,
        size,
        animate: false,
        time: '10:21',
        children: 'How do I install this component?',
      }),
      ChatMessage(h, {
        id: 'first-answer',
        from: 'assistant',
        shape,
        size,
        animate: false,
        children: 'Use the registry URL with shadcn add.',
      }),
      added &&
        ChatMessage(h, {
          id: 'second-question',
          from: 'user',
          shape,
          size,
          time: '10:22',
          children: 'Can I set the shape and size?',
        }),
      Button(h, {
        shape,
        buttonSize: size,
        variant: 'secondary',
        disabled: added,
        children: ['Add message'],
        onPress: Message.Added(),
      }),
    )
  },
})
