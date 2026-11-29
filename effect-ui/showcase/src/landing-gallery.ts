/* @license Layout adapted from Fluid Functionalism cc276ca0. MIT. */
import { Component, UiSchema } from '@effect/ui'
import type { View } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Badge } from '@effect-ui-visuals/fluid/badge'
import { Button } from '@effect-ui-visuals/fluid/button'
import { ThinkingIndicator } from '@effect-ui-visuals/fluid/thinking-indicator'
import { Schema } from 'effect'
import { GalleryDoc, GalleryPreview } from './gallery-preview'
import { Accent, AccentHex, Appearance, AppearancePatch } from './preferences'
import { pages, Routes } from './routes'
import { TabsExample } from './tabs-demos'

const GalleryComposer = Component.lazy('Showcase.GalleryComposer', () =>
  import('./landing-gallery-details').then((m) => m.GalleryComposer),
)
const ColorPickerDemo = Component.lazy('Showcase.ColorPickerDemo', () =>
  import('./color-picker-demo').then((m) => m.ColorPickerDemo),
)
const ComboboxDemos = Component.lazy('Showcase.ComboboxDemos', () =>
  import('./combobox-demos').then((m) => m.ComboboxDemos),
)
const CardDemos = Component.lazy('Showcase.CardDemos', () =>
  import('./composition-demos').then((m) => m.CardDemos),
)
const TooltipDemos = Component.lazy('Showcase.TooltipDemos', () =>
  import('./composition-demos').then((m) => m.TooltipDemos),
)
const BannerDemos = Component.lazy('Showcase.BannerDemos', () =>
  import('./composition-demos').then((m) => m.BannerDemos),
)
const GallerySwitch = Component.lazy('Showcase.GallerySwitch', () =>
  import('./landing-gallery-details').then((m) => m.GallerySwitch),
)
const MenuDemos = Component.lazy('Showcase.MenuDemos', () =>
  import('./control-demos').then((m) => m.MenuDemos),
)
const GroupDemos = Component.lazy('Showcase.GroupDemos', () =>
  import('./control-demos').then((m) => m.GroupDemos),
)
const SliderDemos = Component.lazy('Showcase.SliderDemos', () =>
  import('./control-demos').then((m) => m.SliderDemos),
)
const GalleryRadio = Component.lazy('Showcase.GalleryRadio', () =>
  import('./landing-gallery-details').then((m) => m.GalleryRadio),
)
const GalleryInputGroup = Component.lazy('Showcase.GalleryInputGroup', () =>
  import('./landing-gallery-details').then((m) => m.GalleryInputGroup),
)
const CommandSpecimen = Component.lazy('Showcase.CommandSpecimen', () =>
  import('./command-specimens').then((m) => m.CommandSpecimen),
)
const QuestionDemos = Component.lazy('Showcase.QuestionDemos', () =>
  import('./question-demos').then((m) => m.QuestionDemos),
)
const ChatDemos = Component.lazy('Showcase.ChatDemos', () =>
  import('./transcript-demos').then((m) => m.ChatDemos),
)
const ReasoningDemos = Component.lazy('Showcase.ReasoningDemos', () =>
  import('./thinking-steps-demos').then((m) => m.ReasoningDemos),
)
const BreadcrumbMenuDemo = Component.lazy('Showcase.BreadcrumbMenuDemo', () =>
  import('./breadcrumb-menu-demos').then((m) => m.BreadcrumbMenuDemo),
)
const DialogSpecimen = Component.lazy('Showcase.DialogSpecimen', () =>
  import('./dialog-specimens').then((m) => m.DialogSpecimen),
)
const InputDemos = Component.lazy('Showcase.InputDemos', () =>
  import('./input-demos').then((m) => m.InputDemos),
)
const CarouselDemos = Component.lazy('Showcase.CarouselDemos', () =>
  import('./carousel-demos').then((m) => m.CarouselDemos),
)
const DataTableDemos = Component.lazy('Showcase.DataTableDemos', () =>
  import('./table-demos').then((m) => m.DataTableDemos),
)
const DateDemos = Component.lazy('Showcase.DateDemos', () =>
  import('./date-demos').then((m) => m.DateDemos),
)
const GallerySidebar = Component.lazy('Showcase.GallerySidebar', () =>
  import('./landing-gallery-details').then((m) => m.GallerySidebar),
)
const GalleryCalendar = Component.lazy('Showcase.GalleryCalendar', () =>
  import('./landing-gallery-details').then((m) => m.GalleryCalendar),
)
const GalleryTable = Component.lazy('Showcase.GalleryTable', () =>
  import('./landing-gallery-details').then((m) => m.GalleryTable),
)

const stagePadding: Readonly<Partial<Record<string, string>>> = {
  sidebar: 'px-4 py-8',
  table: 'px-6 py-6',
  'data-table': 'px-6 py-6',
  card: 'px-6 py-5',
  'command-menu': 'px-6 py-8',
  calendar: 'px-4 py-2',
}
const galleryGroups = [
  { family: 'fluid', title: 'More Fluid components', prefix: '/components/' },
  { family: 'charts', title: 'Bklit charts', prefix: '/charts/' },
  { family: 'ramka', title: 'Ramka', prefix: '/ramka/' },
] as const
const isExample = Schema.is(GalleryDoc)
const galleryCatalog = galleryGroups.map(({ family, title, prefix }) => ({
  family,
  title,
  entries: pages.flatMap(({ name, route }) => {
    const path = Routes.printPath(route)
    if (!path.startsWith(prefix)) return []
    const slug = path.slice(prefix.length)
    return isExample(slug) ? [{ slug, name, route }] : []
  }),
}))
const wideExamples = new Set(['composition', 'projection', 'reference-area', 'markers', 'segment'])

const GalleryAccent = UiSchema.TaggedEnum({
  AccentPreviewed: { value: AccentHex },
  AccentChosen: { value: Accent },
})

export const LandingGallery = Html.component({
  name: 'Showcase.LandingGallery',
  props: Schema.Struct({ appearance: Appearance, search: AppearancePatch }),
  model: Schema.Void,
  message: GalleryAccent,
  events: GalleryAccent,
}).make({
  init: () => undefined,
  update: {
    AccentPreviewed: ($, { value }) => $.emit(GalleryAccent.AccentPreviewed({ value })),
    AccentChosen: ($, { value }) => $.emit(GalleryAccent.AccentChosen({ value })),
  },
  view: (h) => {
    const { appearance, search } = h.props
    const props = { appearance }
    const card = <R>({
      slug,
      label,
      body,
      footprint,
      width,
      href,
      family,
      padding,
    }: {
      slug: string
      label: string
      body: View.Children<typeof GalleryAccent.Type, R>
      footprint: string
      width: string
      href: string
      family: string
      padding: string
    }) =>
      h.article
        .key(family + '/' + slug)
        .attrs({ id: family + '-' + slug, 'data-component': family + '/' + slug })
        .class(
          'relative flex min-w-0 flex-col overflow-clip border border-[color:light-dark(var(--border),color-mix(in_oklab,var(--border),transparent_40%))] shadow-[0_1px_2px_light-dark(rgb(0_0_0/0.04),rgb(0_0_0/0.4))] transition-[box-shadow,border-color] duration-80 hover:border-[color:light-dark(color-mix(in_oklab,var(--foreground),transparent_80%),var(--border))] hover:shadow-[0_1px_2px_light-dark(rgb(0_0_0/0.08),rgb(0_0_0/0.6))] focus-within:border-[color:light-dark(color-mix(in_oklab,var(--foreground),transparent_35%),color-mix(in_oklab,var(--foreground),transparent_30%))] focus-within:shadow-[0_1px_3px_light-dark(rgb(0_0_0/0.12),rgb(0_0_0/0.7))] ' +
            (appearance.shape === 'sharp' ? 'rounded-[1px] ' : 'rounded-xl ') +
            footprint,
        )
        .children(
          h.div
            .attr('data-keyboard-scope', '')
            .class(
              'flex min-h-0 flex-1 justify-center ' +
                (slug === 'ask-user-questions' ? 'items-end ' : 'items-center ') +
                padding,
            )
            .children(h.div.class('w-full min-w-0 ' + width).children(body)),
          h.div.class('shrink-0 border-t border-border/40').children(
            h.a
              .attr('href', href)
              .attr('aria-label', 'View ' + label + ' documentation')
              .class(
                'group/link flex items-center gap-2 px-4 py-3 transition-colors duration-80 hover:bg-hover outline-none focus-visible:shadow-[inset_0_0_0_1px_var(--focus-ring,#6B97FF)] ' +
                  (appearance.shape === 'sharp' ? 'rounded-b-[1px]' : 'rounded-b-xl'),
              )
              .children(
                h.span
                  .class(
                    'text-site-body text-muted-foreground transition-colors duration-80 group-hover/link:text-foreground',
                  )
                  .children(label),
              ),
          ),
        )
    const tile = <R>(
      slug: string,
      label: string,
      body: View.Children<typeof GalleryAccent.Type, R>,
      footprint = '',
      width = 'max-w-[420px]',
    ) => ({
      slug,
      node: card({
        slug,
        label,
        body,
        footprint,
        width,
        family: 'fluid',
        href: '/components/' + slug + Routes.print(Routes.Home({ search })).slice(1),
        padding: stagePadding[slug] ?? 'px-6 py-16',
      }),
    })
    const medium = 'md:col-span-2'
    const right = medium + ' xl:col-start-2'
    const large = medium + ' md:row-span-2'
    const featured = [
      tile(
        'input-message',
        'InputMessage',
        [GalleryComposer(h, { key: 'composer', props })],
        medium + ' max-md:min-h-[265px]',
        'max-w-[440px]',
      ),
      tile(
        'thinking-indicator',
        'ThinkingIndicator',
        [
          h.div.class('flex justify-center').children(
            ThinkingIndicator(h, {
              key: 'planning',
              props: { id: 'landing-planning', size: appearance.size },
            }),
          ),
        ],
        'max-md:min-h-[211px]',
      ),
      tile(
        'color-picker',
        'ColorPicker',
        [
          ColorPickerDemo(h, {
            key: 'color',
            props: { ...props, variant: 'gallery' },
            onEmit: {
              AccentPreviewed: GalleryAccent.AccentPreviewed,
              AccentChosen: GalleryAccent.AccentChosen,
            },
          }),
        ],
        large + ' xl:col-start-2',
      ),
      tile('switch', 'Switch', [GallerySwitch(h, { key: 'switch', props })]),
      tile('combobox', 'Combobox', [
        ComboboxDemos(h, { key: 'combo', props: { ...props, variant: 'gallery' } }),
      ]),
      tile(
        'card',
        'Card',
        [CardDemos(h, { key: 'card', props: { ...props, variant: 'gallery' } })],
        medium,
        'max-w-[520px]',
      ),
      tile('select', 'Select', [
        MenuDemos(h, { key: 'select', props: { ...props, kind: 'select' } }),
      ]),
      tile(
        'command-menu',
        'CommandMenu',
        [CommandSpecimen(h, { key: 'commands', props: { ...props, variant: 'gallery' } })],
        large + ' xl:col-start-2',
        'max-w-[520px]',
      ),
      tile('tooltip', 'Tooltip', [
        h.div.class('flex justify-center').children(TooltipDemos(h, { key: 'tooltip', props })),
      ]),
      tile('badge', 'Badge', [
        h.div.class('flex flex-wrap items-center justify-center gap-1.5').children(
          Badge(h, {
            ...appearance,
            variant: 'dot',
            color: 'blue',
            children: ['Published'],
          }),
          Badge(h, { ...appearance, variant: 'dot', color: 'green', children: ['Active'] }),
          Badge(h, { ...appearance, variant: 'dot', color: 'red', children: ['Declined'] }),
        ),
      ]),
      tile(
        'sidebar',
        'Sidebar',
        [GallerySidebar(h, { key: 'sidebar', props })],
        large,
        'max-w-[620px]',
      ),
      tile('radio-group', 'RadioGroup', [GalleryRadio(h, { key: 'radio', props })]),
      tile(
        'chat-message',
        'ChatMessage',
        [ChatDemos(h, { key: 'chat', props: { ...props, variant: 'gallery' } })],
        '',
        'max-w-[300px]',
      ),
      tile(
        'thinking-steps',
        'ThinkingSteps',
        [ReasoningDemos(h, { key: 'steps', props: { ...props, variant: 'gallery' } })],
        large + ' xl:col-start-2',
        'max-w-[380px]',
      ),
      tile('tabs', 'Tabs', [TabsExample(h, { key: 'tabs', props: { ...props, kind: 'gallery' } })]),
      tile('checkbox-group', 'CheckboxGroup', [
        GroupDemos(h, {
          key: 'checkboxes',
          props: { ...props, kind: 'checkbox-group', variant: 'gallery' },
        }),
      ]),
      tile(
        'ask-user-questions',
        'AskUserQuestions',
        [QuestionDemos(h, { key: 'questions', props: { ...props, variant: 'gallery' } })],
        large,
      ),
      tile('slider', 'Slider', [
        SliderDemos(h, { key: 'slider', props: { ...props, variant: 'gallery' } }),
      ]),
      tile('dropdown', 'Dropdown', [
        MenuDemos(h, { key: 'dropdown', props: { ...props, kind: 'dropdown' } }),
      ]),
      tile(
        'banner',
        'Banner',
        [BannerDemos(h, { key: 'banner', props: { ...props, variant: 'gallery' } })],
        right,
        'max-w-[440px]',
      ),
      tile('input-copy', 'InputCopy', [
        InputDemos(h, {
          key: 'copy',
          props: { ...props, kind: 'input-copy', variant: 'gallery' },
        }),
      ]),
      tile(
        'accordion',
        'Accordion',
        [
          GroupDemos(h, {
            key: 'accordion',
            props: { ...props, kind: 'accordion', variant: 'gallery' },
          }),
        ],
        medium,
      ),
      tile('input-group', 'InputGroup', [GalleryInputGroup(h, { key: 'inputs', props })]),
      tile(
        'carousel-dots',
        'CarouselDots',
        [CarouselDemos(h, { key: 'carousel', props: { ...props, variant: 'gallery' } })],
        large + ' xl:col-start-2',
      ),
      tile('button', 'Button', [
        h.div.class('flex flex-wrap items-center gap-2').children(
          (
            [
              ['Primary', 'primary'],
              ['Secondary', 'secondary'],
              ['Tertiary', 'tertiary'],
              ['Ghost', 'ghost'],
            ] as const
          ).map(([label, variant]) =>
            Button(h, {
              shape: appearance.shape,
              buttonSize: 'sm',
              variant,
              children: [label],
            }),
          ),
        ),
      ]),
      tile('breadcrumb', 'Breadcrumb', [
        BreadcrumbMenuDemo(h, { key: 'breadcrumb', props: { ...props, kind: 'gallery' } }),
      ]),
      tile(
        'data-table',
        'DataTable',
        [DataTableDemos(h, { key: 'data', props: { ...props, variant: 'gallery' } })],
        large,
        'max-w-[640px]',
      ),
      tile('table', 'Table', [GalleryTable(h, { key: 'table', props })]),
      tile('dialog', 'Dialog', [
        h.div
          .class('mx-auto w-fit')
          .children(DialogSpecimen(h, { key: 'dialog', props: { ...props, variant: 'gallery' } })),
      ]),
      tile(
        'calendar',
        'Calendar',
        [GalleryCalendar(h, { key: 'calendar', props })],
        right,
        'max-w-[460px]',
      ),
      tile(
        'date-picker',
        'DatePicker',
        [
          DateDemos(h, {
            key: 'dates',
            props: { ...props, kind: 'date-picker', variant: 'gallery' },
          }),
        ],
        'md:col-span-2 xl:col-span-1',
      ),
    ]
    const featuredSlugs = new Set(featured.map(({ slug }) => slug))
    return h.section
      .attr('id', 'showcase-demo')
      .attr('aria-label', 'Interactive component gallery')
      .class('w-full max-w-[1200px] mx-auto px-6 pb-16')
      .children(
        h.nav
          .attr('aria-label', 'Showcase sections')
          .class('mb-3 flex flex-wrap gap-x-4 gap-y-2')
          .children(
            galleryCatalog.map(({ family, title }) =>
              h.a
                .key(family)
                .attr('href', '#showcase-' + family)
                .class(
                  'text-site-caption text-muted-foreground underline-offset-4 hover:text-foreground hover:underline focus-visible:underline',
                )
                .children(title),
            ),
          ),
        h.div
          .class(
            'showcase-grid grid grid-cols-1 gap-3 md:grid-cols-2 md:auto-rows-[300px] md:grid-flow-dense xl:grid-cols-3',
          )
          .children(featured.map(({ node }) => node)),
        galleryCatalog.map(({ family, title, entries }) =>
          h.section
            .key(family)
            .attr('id', 'showcase-' + family)
            .class('mt-12 scroll-mt-12 space-y-4')
            .children(
              h.h2.class('text-site-title').children(title),
              h.div.class('grid grid-cols-1 gap-3 lg:grid-cols-2').children(
                entries
                  .filter(({ slug }) => family !== 'fluid' || !featuredSlugs.has(slug))
                  .map(({ slug, name, route }) =>
                    card({
                      slug,
                      label: name,
                      family,
                      href: Routes.print({ ...route, search: { ...route.search, ...search } }),
                      body: [
                        GalleryPreview(h, {
                          key: family + '/' + slug,
                          props: { doc: slug, appearance, recycle: family === 'charts' },
                        }),
                      ],
                      footprint: wideExamples.has(slug) ? 'lg:col-span-2' : '',
                      width: family === 'fluid' ? 'max-w-[420px]' : 'max-w-[684px]',
                      padding: family === 'fluid' ? 'p-6' : 'p-3',
                    }),
                  ),
              ),
            ),
        ),
      )
  },
})
