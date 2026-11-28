import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import {
  Banner,
  BannerTitle,
  BannerDescription,
  BannerActions,
  BannerAction,
} from '@effect-ui-visuals/fluid/banner'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Schema } from 'effect'
import { Appearance } from './preferences'
import { BannerConfirmation } from './banner-confirmation-demos'

const Message = UiSchema.TaggedEnum({
  Changed: { open: Schema.Boolean },
  Action: { label: Schema.String },
})
export const BannerDemos = Html.component({
  name: 'Showcase.BannerDemos',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.optionalKey(Schema.String) }),
  model: Schema.Struct({ open: Schema.Boolean, action: Schema.String }),
  message: Message,
}).make({
  init: () => ({ open: true, action: '' }),
  update: {
    Changed: ($, { open }) => $.evolve({ open }),
    Action: ($, { label }) => $.evolve({ action: label }),
  },
  view: (h, { open, action }) => {
    const variant = h.props.variant
    if (variant === 'confirmation' || variant === 'tool-confirmation')
      return BannerConfirmation(h, {
        key: variant,
        props: { appearance: h.props.appearance, tool: variant === 'tool-confirmation' },
      })
    const { shape, size } = h.props.appearance
    return h.div.class('space-y-9').children(
      (h.props.variant === undefined || h.props.variant === 'statuses') &&
        h.section.attr('data-specimen', 'statuses').children(
          h.h2
            .attr('aria-hidden', h.props.variant === undefined ? undefined : 'true')
            .class((h.props.variant === undefined ? '' : 'sr-only ') + 'mb-4 text-sm font-medium')
            .children('Statuses'),
          h.div.class('grid max-w-[560px] grid-cols-1 gap-x-3 gap-y-5 sm:grid-cols-2').children(
            (['low', 'high'] as const).map((contrast) =>
              h.div.class('flex flex-col gap-2').children(
                h.span
                  .class('px-1 text-xs text-muted-foreground')
                  .children(contrast === 'low' ? 'Low contrast' : 'High contrast'),
                (['default', 'info', 'success', 'warning', 'error'] as const).map((status) =>
                  Banner(h, {
                    key: `${contrast}-${status}`,
                    shape,
                    size,
                    props: { open: true, status, contrast },
                    children: [
                      BannerTitle(h, {
                        size,
                        children: [status.charAt(0).toUpperCase() + status.slice(1)],
                      }),
                    ],
                  }),
                ),
              ),
            ),
          ),
        ),
      (h.props.variant === undefined || h.props.variant === 'actions') &&
        h.section.attr('data-specimen', 'actions').children(
          h.h2
            .attr('aria-hidden', h.props.variant === undefined ? undefined : 'true')
            .class((h.props.variant === undefined ? '' : 'sr-only ') + 'mb-4 text-sm font-medium')
            .children('Actions'),
          h.div.class('flex max-w-[520px] flex-col gap-3').children(
            [false, true].map((described) =>
              Banner(h, {
                key: `actions-${described}`,
                shape,
                size,
                props: { open: true, status: 'info' },
                described,
                children: [
                  BannerTitle(h, {
                    size,
                    children: [
                      described
                        ? 'The registry has new components'
                        : 'Enjoying Fluid Functionalism?',
                    ],
                  }),
                  described &&
                    BannerDescription(h, {
                      size,
                      children: ['Run the install command again to pull the latest versions.'],
                    }),
                  BannerActions(h, {
                    size,
                    children: (
                      [
                        {
                          variant: 'primary',
                          label: described ? 'Copy command' : 'Star on GitHub',
                        },
                        { variant: 'secondary', label: described ? 'What’s new' : 'Share' },
                        { variant: 'ghost', label: 'Later' },
                      ] as const
                    ).map(({ variant, label }) =>
                      BannerAction(h, {
                        shape,
                        variant,
                        onPress: Message.Action({ label }),
                        children: [label],
                      }),
                    ),
                  }),
                ],
              }),
            ),
          ),
          h.output
            .attr('aria-live', 'polite')
            .class('mt-2 block text-sm text-muted-foreground')
            .children(action),
        ),
      (h.props.variant === undefined || h.props.variant === 'fixed') &&
        h.section.attr('data-specimen', 'fixed').children(
          h.h2
            .attr('aria-hidden', h.props.variant === undefined ? undefined : 'true')
            .class((h.props.variant === undefined ? '' : 'sr-only ') + 'mb-4 text-sm font-medium')
            .children('Fixed'),
          h.div
            .class('relative h-[300px] max-w-[560px] overflow-auto border border-border')
            .children(
              Banner(h, {
                key: 'workspace-update',
                shape,
                size,
                props: { open, status: 'warning', variant: 'fixed' },
                dismissible: true,
                dismissLabel: 'Dismiss workspace update',
                children: [
                  BannerTitle(h, {
                    size,
                    children: ['Registry maintenance tonight at 22:00 UTC'],
                  }),
                  BannerActions(h, {
                    size,
                    children: [
                      BannerAction(h, {
                        shape,
                        children: ['Details'],
                        onPress: Message.Action({ label: 'Details' }),
                      }),
                    ],
                  }),
                ],
                onEmit: {
                  DismissRequested: () => Message.Changed({ open: false }),
                  Exited: () => undefined,
                },
              }),
              h.div.class('p-6 text-sm text-muted-foreground').children('Your workspace content'),
            ),
          Button(h, {
            variant: 'secondary',
            shape,
            buttonSize: size,
            onPress: Message.Changed({ open: true }),
            children: ['Show banner'],
          }),
        ),
      (h.props.variant === undefined || h.props.variant === 'custom-icon') &&
        h.section.attr('data-specimen', 'custom-icon').children(
          h.h2
            .attr('aria-hidden', h.props.variant === undefined ? undefined : 'true')
            .class((h.props.variant === undefined ? '' : 'sr-only ') + 'mb-4 text-sm font-medium')
            .children('Custom icon'),
          Banner(h, {
            key: 'custom-icon',
            shape,
            size,
            props: { open: true },
            icon: h.svg
              .attrs({
                width: '20',
                height: '20',
                viewBox: '0 0 24 24',
                fill: 'none',
                stroke: 'currentColor',
                'stroke-width': '1.5',
                'aria-hidden': 'true',
              })
              .children(
                h.path.attr('d', 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4'),
              ),
            children: [
              BannerTitle(h, { size, children: ['3 new components since your last visit'] }),
            ],
          }),
        ),
    )
  },
})
