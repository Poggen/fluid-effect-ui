import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Switch } from '@effect-ui-visuals/fluid/switch'
import { Schema } from 'effect'
import { Appearance } from './preferences'
import { ButtonPlayground } from './button-demos'

export const buttonVariants = ['primary', 'secondary', 'tertiary', 'ghost', 'destructive'] as const

export const buttonDemos = <Msg>(h: Html.H<Msg>, appearance: typeof Appearance.Type) =>
  h.div.class('space-y-9').children(
    ButtonPlayground(h, { key: 'playground', props: { appearance } }),
    h.section
      .attr('aria-label', 'Button variants')
      .class('border border-border p-5')
      .children(
        h.h2.class('mb-4 text-sm font-medium').children('Variants'),
        h.div.class('flex flex-wrap gap-2').children(
          buttonVariants.map((variant) =>
            Button(h, {
              shape: appearance.shape,
              buttonSize: appearance.size,
              variant,
              children: [
                variant === 'destructive'
                  ? 'Delete'
                  : variant.charAt(0).toUpperCase() + variant.slice(1),
              ],
            }),
          ),
        ),
      ),
    h.section
      .attr('aria-label', 'Buttons with icons')
      .class('border border-border p-5')
      .children(
        h.h2.class('mb-4 text-sm font-medium').children('With Icons'),
        Button(h, {
          shape: appearance.shape,
          buttonSize: appearance.size,
          leadingIcon: h.svg
            .attr('viewBox', '0 0 16 16')
            .class('size-4')
            .attr('fill', 'none')
            .attr('aria-hidden', 'true')
            .children(h.path.attr('d', 'M8 3v10M3 8h10').attr('stroke', 'currentColor')),
          children: ['Add item'],
        }),
      ),
    h.section
      .attr('aria-label', 'Loading and disabled buttons')
      .class('border border-border p-5')
      .children(
        h.h2.class('mb-4 text-sm font-medium').children('Loading & Disabled'),
        h.div.class('flex flex-wrap gap-2').children(
          Button(h, {
            shape: appearance.shape,
            buttonSize: appearance.size,
            loading: true,
            children: ['Saving'],
          }),
          Button(h, {
            shape: appearance.shape,
            buttonSize: appearance.size,
            disabled: true,
            children: ['Disabled'],
          }),
        ),
      ),
  )

const SwitchMessage = UiSchema.TaggedEnum({ Changed: { checked: Schema.Boolean } })
export const SwitchDemos = Html.component({
  name: 'SwitchDemos',
  props: Schema.Struct({ appearance: Appearance }),
  model: Schema.Struct({ checked: Schema.Boolean }),
  message: SwitchMessage,
}).make({
  init: () => ({ checked: true }),
  update: { Changed: ($, { checked }) => $.evolve({ checked }) },
  view: (h, { checked }) =>
    h.div.class('space-y-9').children(
      h.section.children(
        h.h2.class('mb-4 text-sm font-medium').children('Basic'),
        Switch(h, {
          key: 'notifications',
          props: {
            id: 'notifications',
            shape: h.props.appearance.shape,
            size: h.props.appearance.size,
            label: 'Notifications',
            checked,
          },
          onEmit: SwitchMessage.Changed,
        }),
      ),
      h.section.children(
        h.h2.class('mb-4 text-sm font-medium').children('Disabled'),
        Switch(h, {
          key: 'sound',
          props: {
            id: 'sound',
            shape: h.props.appearance.shape,
            size: h.props.appearance.size,
            label: 'Sound effects',
            checked: false,
            disabled: true,
          },
        }),
      ),
    ),
})
