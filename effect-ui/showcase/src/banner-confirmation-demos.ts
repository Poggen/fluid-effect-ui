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
    const size = appearance.size === 'compact' ? '16' : '20'
    return h.div.class('relative flex w-full max-w-[480px] flex-col items-start gap-3').children(
      Confirmation(h, {
        key,
        id: 'confirmation-' + key,
        shape: appearance.shape,
        size: appearance.size,
        title: [tool ? 'Run searchDocs?' : 'Run pnpm build?'],
        description: [
          tool
            ? 'Searches the project documentation.'
            : 'Builds the app into .next. Takes about a minute.',
        ],
        ...(tool && {
          icon: h.svg
            .attrs({
              viewBox: '0 0 24 24',
              width: size,
              height: size,
              fill: 'none',
              stroke: 'currentColor',
              'stroke-width': '1.5',
              'stroke-linecap': 'round',
              'aria-hidden': 'true',
            })
            .children(
              h.circle.attrs({ r: '8', cx: '10.5', cy: '10.5' }),
              h.path.attr('d', 'm21 21-4.5-4.5'),
            ),
        }),
        state: approved === null ? 'requested' : approved ? 'approved' : 'denied',
        onEmit: () => undefined,
        onApprove: Message.Answered({ approved: true }),
        onDeny: Message.Answered({ approved: false }),
      }),
      (!tool || approved !== null) &&
        Button(h, {
          variant: 'ghost',
          buttonSize: 'compact',
          shape: appearance.shape,
          onPress: Message.Replayed(),
          className: tool ? 'absolute right-0 top-full mt-2' : approved === null ? 'invisible' : '',
          children: ['Ask again'],
        }),
    )
  },
})
