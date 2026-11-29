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
const galleryTitles = ['Fluid motion', 'Accessible', 'Yours to theme', 'Fluid hover']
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
  GalleryPressed: {},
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
    GalleryPressed: ($) => $.model,
    Dismissed: ($) => $.evolve({ dismissed: true }),
    Reset: ($) => $.evolve({ dismissed: false }),
  },
  view: (h, { selectedIndex, dismissed, systemDark }) => {
    const { shape, size, accent, theme } = h.props.appearance
    const resolvedTheme = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme
    const banner = tintCardArt(CARD_BANNER, accent, resolvedTheme)
    const thumb = tintCardArt(CARD_THUMB, accent, resolvedTheme)
    const root = h.div
      .onMount(
        ObserveSystemTheme({}).pipe(Mount.map(({ dark }) => Message.SystemThemeChanged({ dark }))),
      )
      .class('w-full min-w-0 max-w-full space-y-9')
    if (h.props.variant === 'gallery')
      return root.children(
        CardGroup(h, {
          orientation: 'inline',
          shape,
          size,
          count: galleryTitles.length,
          className: 'w-full max-w-[520px]',
          children: (group) =>
            galleryTitles.map((title, index) =>
              Card(h, {
                group,
                index,
                label: title,
                size: 'compact',
                className: 'min-h-[52px] py-1.5',
                onPress: Message.GalleryPressed(),
                children: (context) => [
                  CardMedia(h, {
                    ...context,
                    logo: thumb,
                    logoAlt: '',
                    size: 28,
                    density: 'compact',
                  }),
                  CardHeader(h, {
                    ...context,
                    children: [CardTitle(h, { ...context, children: [title] })],
                  }),
                ],
              }),
            ),
        }),
      )
    return root.children(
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
          h.section
            .class('flex w-full min-w-0 flex-col items-center')
            .attr('data-specimen', id)
            .children(
              h.props.variant === undefined &&
                h.h2.class('mb-4 text-sm font-medium').children(title),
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
                      label: title,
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
        h.section
          .class('flex w-full min-w-0 flex-col items-center')
          .attr('data-specimen', 'composed')
          .children(
            h.props.variant === undefined &&
              h.h2.class('mb-4 text-sm font-medium').children('Fully yours — compose anything'),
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
                            'M9 11.222 12.778 15m-4.803 5.975C6.608 22.342 4 22 2 22c1.025-2-.342-4.608 1.025-5.975a3.5 3.5 0 0 1 4.95 4.95Zm3.947-5.05 9.137-9.868a2.204 2.204 0 0 0-3.116-3.116L8.075 12.08c-.51.472-.765.708-.913.96a2 2 0 0 0-.038 1.967c.139.257.385.503.876.994.491.492.737.737.994.876a2 2 0 0 0 1.968-.038c.251-.148.487-.403.96-.913Z',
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
                            'M20 19v-3H7a3 3 0 0 0-3 3m4.8 3h8c1.12 0 1.68 0 2.108-.218a2 2 0 0 0 .874-.874C20 20.48 20 19.92 20 18.8V5.2c0-1.12 0-1.68-.218-2.108a2 2 0 0 0-.874-.874C18.48 2 17.92 2 16.8 2h-8c-1.68 0-2.52 0-3.162.327a3 3 0 0 0-1.311 1.311C4 4.28 4 5.12 4 6.8v10.4c0 1.68 0 2.52.327 3.162a3 3 0 0 0 1.311 1.311C6.28 22 7.12 22 8.8 22Z',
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
