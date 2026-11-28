/* @license Adapted from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import {
  Card,
  CardButton,
  CardContent,
  CardDescription,
  CardFeature,
  CardFooter,
  CardGroup,
  CardHeader,
  CardImage,
  CardMedia,
  CardTitle,
} from '@effect-ui-visuals/fluid/card'
import { Schema } from 'effect'
import { CARD_BANNER, CARD_THUMB, CARD_DEMO_ITEMS, tintCardArt } from './display-card-art'
import { Appearance, ObserveSystemTheme } from './preferences'

const features = CARD_DEMO_ITEMS.slice(0, 4)
const glyph = <Msg>(h: Html.H<Msg>, d: string, size: number, className: string) =>
  h.svg
    .attrs({
      width: String(size),
      height: String(size),
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.5',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    })
    .class(className)
    .children(h.path.attr('d', d))
const Message = UiSchema.TaggedEnum({
  Selected: { index: Schema.Int },
  Dismissed: {},
  Reset: {},
  SystemThemeChanged: { dark: Schema.Boolean },
})
export const CardDemos = Html.component({
  name: 'Showcase.CardDemos',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.optionalKey(Schema.String) }),
  model: Schema.Struct({
    selectedIndex: Schema.Int,
    dismissed: Schema.Boolean,
    systemDark: Schema.Boolean,
  }),
  message: Message,
}).make({
  init: () => ({ selectedIndex: 1, dismissed: false, systemDark: false }),
  update: {
    SystemThemeChanged: ($, { dark }) => $.evolve({ systemDark: dark }),
    Selected: ($, { index }) => $.evolve({ selectedIndex: index }),
    Dismissed: ($) => $.evolve({ dismissed: true }),
    Reset: ($) => $.evolve({ dismissed: false }),
  },
  view: (h, { selectedIndex, dismissed, systemDark }) => {
    const { shape, size, accent, theme } = h.props.appearance
    const resolvedTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme
    const banner = tintCardArt(CARD_BANNER, accent, resolvedTheme)
    const thumb = tintCardArt(CARD_THUMB, accent, resolvedTheme)
    return h.div
      .onMount(
        ObserveSystemTheme({}).pipe(Mount.map(({ dark }) => Message.SystemThemeChanged({ dark }))),
      )
      .class('w-full min-w-0 max-w-full space-y-9')
      .children(
        (
          [
            {
              id: 'basic',
              title: 'Basic',
              orientation: 'inline',
              columns: 1,
              separated: false,
              border: 'none',
            },
            {
              id: 'grid',
              title: 'Grid',
              orientation: 'card',
              columns: 2,
              separated: true,
              border: 'outlined',
            },
            {
              id: 'outlined',
              title: 'Outlined',
              orientation: 'inline',
              columns: 1,
              separated: false,
              border: 'outlined',
            },
            {
              id: 'separated',
              title: 'Separated',
              orientation: 'inline',
              columns: 1,
              separated: true,
              border: 'none',
            },
            {
              id: 'selected',
              title: 'Selected',
              orientation: 'inline',
              columns: 1,
              separated: false,
              border: 'none',
            },
          ] as const
        )
          .filter(({ id }) => h.props.variant === undefined || h.props.variant === id)
          .map(({ id, title, ...layout }) =>
            h.section.attr('data-specimen', id).children(
              h.h2
                .attr('aria-hidden', h.props.variant === undefined ? undefined : 'true')
                .class(
                  (h.props.variant === undefined ? '' : 'sr-only ') + 'mb-4 text-sm font-medium',
                )
                .children(title),
              CardGroup(h, {
                ...layout,
                shape,
                size,
                count: features.length,
                className:
                  id === 'grid' || id === 'separated'
                    ? 'w-full max-w-[560px]'
                    : 'w-full max-w-[520px]',
                selectedIndex: id === 'selected' ? selectedIndex : -1,
                children: (group) =>
                  features.map(({ title, description, icon }, index) =>
                    Card(h, {
                      group,
                      index,
                      label: `${id}: ${title}`,
                      onPress: Message.Selected({ index }),
                      ...(id === 'selected' ? { selected: selectedIndex === index } : {}),
                      ...(id === 'grid' || id === 'separated'
                        ? {
                            image: (context) =>
                              CardImage(h, {
                                orientation: context.orientation ?? 'card',
                                src: banner,
                                alt: '',
                              }),
                          }
                        : {}),
                      children: (context) => [
                        (id === 'basic' || id === 'selected') &&
                          CardMedia(h, {
                            ...context,
                            density: size,
                            size: 22,
                            icon: glyph(
                              h,
                              icon,
                              size === 'compact' ? 16 : 18,
                              'text-muted-foreground',
                            ),
                          }),
                        id === 'outlined' &&
                          CardMedia(h, {
                            ...context,
                            density: size,
                            size: 22,
                            logo: thumb,
                            logoAlt: '',
                          }),
                        CardHeader(h, {
                          ...context,
                          children: [
                            CardTitle(h, { ...context, children: [title] }),
                            CardDescription(h, { ...context, children: [description] }),
                          ],
                        }),
                        id !== 'selected' &&
                          CardFooter(h, {
                            ...context,
                            children: [
                              CardButton(h, {
                                ...context,
                                variant: id === 'basic' ? 'ghost' : 'primary',
                                children: [id === 'basic' ? 'Connect' : 'Get started'],
                                onPress: Message.Selected({ index }),
                              }),
                              (id === 'grid' || id === 'separated') &&
                                CardButton(h, {
                                  ...context,
                                  variant: 'secondary',
                                  children: ['Learn more'],
                                  onPress: Message.Selected({ index }),
                                }),
                              id === 'separated' &&
                                CardButton(h, {
                                  ...context,
                                  children: ['Connect'],
                                  onPress: Message.Selected({ index }),
                                }),
                            ],
                          }),
                      ],
                    }),
                  ),
              }),
            ),
          ),
        (h.props.variant === undefined || h.props.variant === 'composed') &&
          h.section.attr('data-specimen', 'composed').children(
            h.h2
              .attr('aria-hidden', h.props.variant === undefined ? undefined : 'true')
              .class((h.props.variant === undefined ? '' : 'sr-only ') + 'mb-4 text-sm font-medium')
              .children('Fully yours — compose anything'),
            !dismissed &&
              h.div.class('w-full max-w-[300px]').children(
                Card(h, {
                  shape,
                  size,
                  className: 'border border-border/60 overflow-hidden rounded-xl',
                  dismissible: true,
                  dismissLabel: 'Dismiss update',
                  onDismiss: Message.Dismissed(),
                  image: () => CardImage(h, { src: banner, alt: '' }),
                  children: (context) => [
                    CardHeader(h, {
                      ...context,
                      children: [
                        CardTitle(h, { ...context, children: ['Meet the new Card component'] }),
                      ],
                    }),
                    CardContent(h, {
                      ...context,
                      className: 'flex flex-col gap-3',
                      children: [
                        CardFeature(h, {
                          ...context,
                          icon: glyph(
                            h,
                            'm14 6 4-4 4 4-4 4M16 8l-7 7M4 14c-3 0-1 5-3 7 2 1 8 0 8-4a4 4 0 0 0-5-3z',
                            size === 'compact' ? 14 : 16,
                            'mt-0.5 shrink-0 text-muted-foreground',
                          ),
                          title: 'Always pixel-perfect',
                          description:
                            'Renders your design exactly — token-driven and crisp in light and dark, at any radius',
                        }),
                        CardFeature(h, {
                          ...context,
                          icon: glyph(
                            h,
                            'M3 3h7v18H3zM14 3h7v18h-7zM6.5 7v5M17.5 7v5',
                            size === 'compact' ? 14 : 16,
                            'mt-0.5 shrink-0 text-muted-foreground',
                          ),
                          title: 'Stacked, inline, or grid',
                          description:
                            'One compositional API — borderless by default, with separated tiles or a shared frame',
                        }),
                      ],
                    }),
                    CardFooter(h, {
                      ...context,
                      children: [
                        CardButton(h, {
                          ...context,
                          variant: 'primary',
                          children: ['Get started'],
                        }),
                        CardButton(h, { ...context, variant: 'ghost', children: ['Learn more'] }),
                      ],
                    }),
                  ],
                }),
              ),
            dismissed &&
              h.button
                .attr('type', 'button')
                .class(
                  'text-site-body text-muted-foreground hover:text-foreground underline underline-offset-4 cursor-pointer',
                )
                .on('click', Message.Reset())
                .children('Restore card'),
          ),
      )
  },
})
