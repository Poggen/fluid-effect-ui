import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Switch } from '@effect-ui-visuals/fluid/switch'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const demoIcon = <Msg>(h: Html.H<Msg>, d: string) =>
  h.svg
    .attrs({
      viewBox: '0 0 16 16',
      width: '16',
      height: '16',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.5',
      'aria-hidden': 'true',
    })
    .children(h.path.attr('d', d))

export const buttonVariants = ['primary', 'secondary', 'tertiary', 'ghost', 'destructive'] as const

export const buttonDemos = <Msg>(
  h: Html.H<Msg>,
  appearance: typeof Appearance.Type,
  variant?: string,
) =>
  h.div.class('space-y-9').children(
    (variant === undefined || variant === 'variants') &&
      h.section
        .attr('aria-label', 'Button variants')
        .class('border border-border p-5')
        .children(
          h.h2
            .attr('aria-hidden', variant === undefined ? undefined : 'true')
            .class((variant === undefined ? '' : 'sr-only ') + 'mb-4 text-sm font-medium')
            .children('Variants'),
          h.div.class('flex w-fit max-w-full flex-col gap-8').children(
            h.div.class('flex flex-wrap items-center gap-2').children(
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
            h.div.class('flex flex-col gap-2').children(
              buttonVariants.map((variant) =>
                Button(h, {
                  shape: appearance.shape,
                  buttonSize: appearance.size,
                  variant,
                  className: 'w-full',
                  children: [
                    variant === 'destructive'
                      ? 'Delete'
                      : variant.charAt(0).toUpperCase() + variant.slice(1),
                  ],
                }),
              ),
            ),
          ),
        ),
    (variant === undefined || variant === 'icons') &&
      h.section
        .attr('aria-label', 'Buttons with icons')
        .class('border border-border p-5')
        .children(
          h.h2
            .attr('aria-hidden', variant === undefined ? undefined : 'true')
            .class((variant === undefined ? '' : 'sr-only ') + 'mb-4 text-sm font-medium')
            .children('With Icons'),
          h.div.class('flex flex-wrap items-center gap-2').children(
            Button(h, {
              shape: appearance.shape,
              buttonSize: appearance.size,
              leadingIcon: demoIcon(h, 'M8 3v10M3 8h10'),
              children: ['Create'],
            }),
            Button(h, {
              shape: appearance.shape,
              buttonSize: appearance.size,
              variant: 'secondary',
              trailingIcon: demoIcon(h, 'M3 8h10M9 4l4 4-4 4'),
              children: ['Next'],
            }),
            Button(h, {
              shape: appearance.shape,
              buttonSize: appearance.size,
              variant: 'tertiary',
              leadingIcon: demoIcon(h, 'M10.5 10.5 14 14M11 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0'),
              trailingIcon: demoIcon(h, 'M3 8h10M9 4l4 4-4 4'),
              children: ['Search'],
            }),
          ),
        ),
    (variant === undefined || variant === 'shortcut') &&
      h.section
        .attr('data-specimen', 'keyboard-shortcut')
        .attr('aria-label', 'Keyboard shortcuts')
        .class('border border-border p-5')
        .children(
          h.h2
            .attr('aria-hidden', variant === undefined ? undefined : 'true')
            .class((variant === undefined ? '' : 'sr-only ') + 'mb-4 text-sm font-medium')
            .children('Keyboard Shortcut'),
          h.div.class('flex flex-wrap items-center gap-2').children(
            Button(h, {
              shape: appearance.shape,
              buttonSize: appearance.size,
              shortcut: '⌘↵',
              children: ['Add'],
            }),
            Button(h, {
              shape: appearance.shape,
              buttonSize: appearance.size,
              variant: 'secondary',
              shortcut: '⌘K',
              children: ['Search'],
            }),
            Button(h, {
              shape: appearance.shape,
              buttonSize: appearance.size,
              variant: 'tertiary',
              shortcut: ['Ctrl', 'S'],
              children: ['Save'],
            }),
          ),
        ),
    (variant === undefined || variant === 'loading') &&
      h.section
        .attr('aria-label', 'Loading and disabled buttons')
        .class('border border-border p-5')
        .children(
          h.h2
            .attr('aria-hidden', variant === undefined ? undefined : 'true')
            .class((variant === undefined ? '' : 'sr-only ') + 'mb-4 text-sm font-medium')
            .children('Loading & Disabled'),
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
  props: Schema.Struct({ appearance: Appearance, variant: Schema.optionalKey(Schema.String) }),
  model: Schema.Struct({ checked: Schema.Boolean }),
  message: SwitchMessage,
}).make({
  init: () => ({ checked: false }),
  update: { Changed: ($, { checked }) => $.evolve({ checked }) },
  view: (h, { checked }) =>
    h.div.class('space-y-9').children(
      h.props.variant !== 'disabled' &&
        h.section.children(
          !h.props.variant && h.h2.class('mb-4 text-sm font-medium').children('Basic'),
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
      h.props.variant !== 'basic' &&
        h.section.children(
          !h.props.variant && h.h2.class('mb-4 text-sm font-medium').children('Disabled'),
          Switch(h, {
            key: 'sound',
            props: {
              id: 'sound',
              shape: h.props.appearance.shape,
              size: h.props.appearance.size,
              label: 'Disabled option',
              checked: false,
              disabled: true,
            },
          }),
        ),
    ),
})
