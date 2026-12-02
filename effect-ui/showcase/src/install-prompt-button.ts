/* @license Layout adapted from Fluid Functionalism cc276ca0. MIT. */
import { Command, Component, UiSchema } from 'effect/ui'
import { Html } from 'effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { InputCopyWrite } from '@effect-ui-visuals/fluid/input-copy'
import { Effect, Schema } from 'effect'
import { homeInstallPrompt } from './home-install-prompt'
import { AppearancePatch } from './preferences'
import { MapcnItem } from './routes'

const Message = UiSchema.TaggedEnum({
  Copy: {},
  Completed: { ok: Schema.Boolean, generation: Schema.Number },
  Expired: { generation: Schema.Number },
})
const Expire = Command.make(
  'Showcase.HomeHero.Expire',
  { args: { generation: Schema.Number }, mode: 'switch' },
  ({ generation }) => Effect.sleep('2 seconds').pipe(Effect.as(Message.Expired({ generation }))),
)

export const InstallPromptButton = Html.component({
  name: 'Showcase.InstallPromptButton',
  props: Schema.Struct({
    search: AppearancePatch,
    className: Schema.optionalKey(Schema.String),
    componentName: Schema.optionalKey(Schema.String),
    family: Schema.optionalKey(Schema.Literals(['fluid', 'ramka'])),
    mapcnItem: Schema.optionalKey(MapcnItem),
  }),
  model: Schema.Struct({
    status: Schema.Literals(['idle', 'copied', 'error']),
    generation: Schema.Number,
  }),
  message: Message,
  restore: false,
}).make({
  init: () => ({ status: 'idle', generation: 0 }),
  update: {
    Copy: ($) => {
      const generation = $.model.generation + 1
      return $.evolve({ generation }).run(
        InputCopyWrite.make({
          value: homeInstallPrompt(
            $.props.search,
            $.props.componentName,
            $.props.family,
            $.props.mapcnItem,
          ),
          generation,
        }).pipe(
          Command.map((result) =>
            result._tag === 'Completed'
              ? Message.Completed({ ok: result.ok, generation: result.generation })
              : Component.noop,
          ),
        ),
      )
    },
    Completed: ($, { ok, generation }) =>
      generation !== $.model.generation
        ? $.model
        : $.evolve({ status: ok ? 'copied' : 'error' }).run(Expire.make({ generation })),
    Expired: ($, { generation }) =>
      generation === $.model.generation ? $.evolve({ status: 'idle' }) : $.model,
  },
  view: (h, { status }) => {
    const { search } = h.props
    const glyph = h.svg
      .attrs({
        width: '14',
        height: '14',
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.5',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round',
        'aria-hidden': 'true',
      })
      .children(
        status === 'copied'
          ? h.path.attr('d', 'M5 12l4 4L19 6')
          : [
              h.rect.attrs({ x: '8', y: '8', width: '12', height: '12', rx: '2' }),
              h.path.attr('d', 'M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3'),
            ],
      )
    return h.span.class('contents').children(
      Button(h, {
        buttonSize: h.props.componentName === undefined ? 'compact' : (search.size ?? 'default'),
        shape: search.shape ?? 'sharp',
        leadingIcon: glyph,
        className: h.props.className ?? '',
        onPress: Message.Copy(),
        children: [h.props.componentName === undefined ? 'Copy install prompt' : 'Copy prompt'],
      }),
      h.span
        .attr('role', 'status')
        .attr('aria-live', 'polite')
        .class('sr-only')
        .children(
          status === 'copied'
            ? 'Install prompt copied'
            : status === 'error'
              ? 'Copy failed. Try again.'
              : '',
        ),
    )
  },
})
