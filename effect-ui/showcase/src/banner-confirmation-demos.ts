/* @license Derived from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Confirmation } from '@effect-ui-visuals/fluid/confirmation'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const Message = UiSchema.TaggedEnum({
  Answered: { approved: Schema.Boolean },
  Replayed: {},
})

export const BannerConfirmation = Html.component({
  name: 'Showcase.BannerConfirmation',
  props: Schema.Struct({ appearance: Appearance, tool: Schema.Boolean }),
  model: Schema.Struct({ approved: Schema.NullOr(Schema.Boolean) }),
  message: Message,
}).make({
  init: () => ({ approved: null }),
  update: {
    Answered: ($, { approved }) => ($.model.approved === null ? $.evolve({ approved }) : $.model),
    Replayed: ($) => $.evolve({ approved: null }),
  },
  view: (h, { approved }) => {
    const { appearance, tool } = h.props
    const key = tool ? 'search-docs' : 'run-build'
    return h.div.class('grid w-full max-w-[480px] gap-3').children(
      Confirmation(h, {
        key,
        id: 'confirmation-' + key,
        shape: appearance.shape,
        size: appearance.size,
        title: [tool ? 'Run searchDocs?' : 'Run pnpm build?'],
        description: [
          tool
            ? 'Searches the project documentation.'
            : 'Builds the project and reports any errors.',
        ],
        state: approved === null ? 'requested' : approved ? 'approved' : 'denied',
        onEmit: () => undefined,
        onApprove: Message.Answered({ approved: true }),
        onDeny: Message.Answered({ approved: false }),
      }),
      h.div.class('justify-self-end').children(
        Button(h, {
          variant: 'ghost',
          buttonSize: 'compact',
          shape: appearance.shape,
          onPress: Message.Replayed(),
          children: ['Replay'],
        }),
      ),
    )
  },
})
