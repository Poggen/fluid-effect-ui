import { Command, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Switch } from '@effect-ui-visuals/fluid/switch'
import { Effect, Schema } from 'effect'
import { Appearance } from './preferences'

const demoIcon = <Msg>(h: Html.H<Msg>, d: string, size: typeof Appearance.Type.size) =>
  h.svg
    .attrs({
      viewBox: '0 0 24 24',
      width: size === 'compact' ? '14' : '16',
      height: size === 'compact' ? '14' : '16',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.5',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    })
    .children(h.path.attr('d', d))

export const buttonVariants = ['primary', 'secondary', 'tertiary', 'ghost', 'destructive'] as const

const LoadingMessage = UiSchema.TaggedEnum({ Started: {}, Completed: {} })
const CompleteLoading = Command.make('Showcase.ButtonExample.CompleteLoading', { args: {} }, () =>
  Effect.sleep('2 seconds').pipe(Effect.as(LoadingMessage.Completed())),
)
const ButtonLoadingExample = Html.component({
  name: 'Showcase.ButtonLoadingExample',
  props: Appearance,
  model: Schema.Boolean,
  message: LoadingMessage,
  restore: false,
}).make({
  init: () => false,
  update: {
    Started: ($) => $.set(true).run(CompleteLoading.make({})),
    Completed: ($) => $.set(false),
  },
  view: (h, loading) =>
    h.div.class('flex flex-wrap items-center gap-2').children(
      Button(h, {
        shape: h.props.shape,
        buttonSize: h.props.size,
        loading,
        onPress: LoadingMessage.Started(),
        children: ['Click me'],
      }),
      Button(h, {
        shape: h.props.shape,
        buttonSize: h.props.size,
        variant: 'secondary',
        loading: true,
        leadingIcon: demoIcon(h, 'M12 2v4m0 12v4M2 12h4m12 0h4', h.props.size),
        children: ['Saving'],
      }),
      Button(h, {
        shape: h.props.shape,
        buttonSize: h.props.size,
        disabled: true,
        children: ['Disabled'],
      }),
    ),
})

export const buttonDemos = <Msg>(
  h: Html.H<Msg>,
  appearance: typeof Appearance.Type,
  variant?: string,
) =>
  h.div.class('flex w-full min-w-0 flex-col items-center gap-9').children(
    (variant === undefined || variant === 'variants') &&
      h.section
        .class('max-w-full')
        .attr('aria-label', 'Button variants')
        .children(
          variant === undefined && h.h2.class('mb-4 text-sm font-medium').children('Variants'),
          h.div.class('flex w-fit min-w-0 max-w-full flex-col gap-8').children(
            h.div
              .class(
                'flex items-center gap-2 overflow-x-auto [scrollbar-width:none] [&_button]:shrink-0',
              )
              .children(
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
      h.section.attr('aria-label', 'Buttons with icons').children(
        variant === undefined && h.h2.class('mb-4 text-sm font-medium').children('With Icons'),
        h.div.class('flex flex-wrap items-center gap-2').children(
          Button(h, {
            shape: appearance.shape,
            buttonSize: appearance.size,
            leadingIcon: demoIcon(h, 'M12 5v14m-7-7h14', appearance.size),
            children: ['Create'],
          }),
          Button(h, {
            shape: appearance.shape,
            buttonSize: appearance.size,
            variant: 'secondary',
            trailingIcon: demoIcon(h, 'M5 12h14m0 0-7-7m7 7-7 7', appearance.size),
            children: ['Next'],
          }),
          Button(h, {
            shape: appearance.shape,
            buttonSize: appearance.size,
            variant: 'tertiary',
            leadingIcon: demoIcon(
              h,
              'm21 21-4.35-4.35M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
              appearance.size,
            ),
            trailingIcon: demoIcon(h, 'M5 12h14m0 0-7-7m7 7-7 7', appearance.size),
            children: ['Search'],
          }),
        ),
      ),
    (variant === undefined || variant === 'shortcut') &&
      h.section
        .attr('data-specimen', 'keyboard-shortcut')
        .attr('aria-label', 'Keyboard shortcuts')
        .children(
          variant === undefined &&
            h.h2.class('mb-4 text-sm font-medium').children('Keyboard Shortcut'),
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
        .children(
          variant === undefined &&
            h.h2.class('mb-4 text-sm font-medium').children('Loading & Disabled'),
          ButtonLoadingExample(h, { props: appearance }),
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
