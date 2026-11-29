import { Command, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import {
  Banner,
  BannerTitle,
  BannerDescription,
  BannerActions,
  BannerAction,
} from '@effect-ui-visuals/fluid/banner'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Effect, Schema } from 'effect'
import { Appearance } from './preferences'
import { BannerConfirmation } from './banner-confirmation-demos'
import { bannerMockPage } from './banner-demo-layout'

const Message = UiSchema.TaggedEnum({
  Changed: { open: Schema.Boolean },
  Action: { label: Schema.String },
})
const replayGalleryBanner = Command.make(
  'Showcase.ReplayGalleryBanner',
  { args: {}, mode: 'switch' },
  () => Effect.sleep('1200 millis').pipe(Effect.as(Message.Changed({ open: true }))),
)
export const BannerDemos = Html.component({
  name: 'Showcase.BannerDemos',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.optionalKey(Schema.String) }),
  model: Schema.Struct({ open: Schema.Boolean, action: Schema.String }),
  message: Message,
}).make({
  init: () => ({ open: true, action: '' }),
  update: {
    Changed: ($, { open }) => {
      const next = $.evolve({ open })
      return !open && $.props.variant === 'gallery' ? next.run(replayGalleryBanner.make({})) : next
    },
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
    if (variant === 'gallery') {
      return Banner(h, {
        key: 'registry-update',
        shape,
        size,
        props: { open, status: 'info' },
        described: true,
        dismissible: true,
        onEmit: {
          DismissRequested: () => Message.Changed({ open: false }),
          Exited: () => undefined,
        },
        children: [
          BannerTitle(h, { size, children: ['The registry has new components'] }),
          BannerDescription(h, {
            size,
            children: ['Run the install command again to pull the latest versions.'],
          }),
          BannerActions(h, {
            size,
            children: [
              BannerAction(h, { shape, variant: 'primary', children: ['Copy command'] }),
              BannerAction(h, { shape, variant: 'ghost', children: ['Later'] }),
            ],
          }),
        ],
      })
    }
    return h.div.class('w-full min-w-0 space-y-9').children(
      (h.props.variant === undefined || h.props.variant === 'statuses') &&
        h.section
          .class('flex min-w-0 flex-col items-center')
          .attr('data-specimen', 'statuses')
          .children(
            variant === undefined && h.h2.class('mb-4 text-sm font-medium').children('Statuses'),
            h.div
              .class('grid w-full max-w-[560px] grid-cols-1 gap-x-3 gap-y-5 sm:grid-cols-2')
              .children(
                (['low', 'high'] as const).map((contrast) =>
                  h.div.class('flex flex-col gap-2').children(
                    h.span
                      .class('px-1 text-site-caption text-muted-foreground')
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
        h.section
          .class('flex min-w-0 flex-col items-center')
          .attr('data-specimen', 'actions')
          .children(
            variant === undefined && h.h2.class('mb-4 text-sm font-medium').children('Actions'),
            h.div.class('flex w-full max-w-[520px] flex-col gap-3').children(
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
                          { variant: 'secondary', label: described ? "What's new" : 'Share' },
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
            h.output.attr('aria-live', 'polite').class('sr-only').children(action),
          ),
      (h.props.variant === undefined || h.props.variant === 'fixed') &&
        h.section
          .class('flex min-w-0 flex-col items-center')
          .attr('data-specimen', 'fixed')
          .children(
            variant === undefined && h.h2.class('mb-4 text-sm font-medium').children('Fixed'),
            bannerMockPage(
              h,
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
              'h-[300px]',
              !open
                ? Button(h, {
                    variant: 'ghost',
                    shape,
                    buttonSize: 'compact',
                    onPress: Message.Changed({ open: true }),
                    children: ['Show banner'],
                  })
                : undefined,
            ),
          ),
      (h.props.variant === undefined || h.props.variant === 'custom-icon') &&
        h.section
          .class('flex min-w-0 flex-col items-center')
          .attr('data-specimen', 'custom-icon')
          .children(
            variant === undefined && h.h2.class('mb-4 text-sm font-medium').children('Custom icon'),
            h.div.class('w-full max-w-[520px]').children(
              Banner(h, {
                key: 'custom-icon',
                shape,
                size,
                props: { open: true },
                icon: h.svg
                  .attrs({
                    width: size === 'compact' ? '16' : '20',
                    height: size === 'compact' ? '16' : '20',
                    viewBox: '0 0 24 24',
                    fill: 'none',
                    stroke: 'currentColor',
                    'stroke-width': '1.5',
                    'stroke-linecap': 'round',
                    'stroke-linejoin': 'round',
                    'aria-hidden': 'true',
                  })
                  .children(
                    h.path.attr(
                      'd',
                      'M9.354 21c.705.622 1.632 1 2.646 1s1.94-.378 2.646-1M18 8A6 6 0 1 0 6 8c0 3.09-.78 5.206-1.65 6.605-.735 1.18-1.102 1.771-1.089 1.936.015.182.054.252.2.36.133.099.732.099 1.928.099H18.61c1.196 0 1.795 0 1.927-.098.147-.11.186-.179.2-.361.014-.165-.353-.755-1.088-1.936C18.78 13.206 18 11.09 18 8Z',
                    ),
                  ),
                children: [
                  BannerTitle(h, { size, children: ['3 new components since your last visit'] }),
                ],
              }),
            ),
          ),
    )
  },
})
