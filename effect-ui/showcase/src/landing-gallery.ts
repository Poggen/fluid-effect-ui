/* @license Layout adapted from Fluid Functionalism cc276ca0. MIT. */
import { Component } from '@effect/ui'
import type { View } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Badge } from '@effect-ui-visuals/fluid/badge'
import { Button } from '@effect-ui-visuals/fluid/button'
import { ThinkingIndicator } from '@effect-ui-visuals/fluid/thinking-indicator'
import { Schema } from 'effect'
import { Appearance, AppearancePatch } from './preferences'
import { Routes } from './routes'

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
const ChoiceDemos = Component.lazy('ChoiceDemos', () =>
  import('./form-demos').then((m) => m.ChoiceDemos),
)
const CommandDemos = Component.lazy('Showcase.CommandDemos', () =>
  import('./question-demos').then((m) => m.CommandDemos),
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
const TabsDemos = Component.lazy('TabsDemos', () =>
  import('./overlay-demos').then((m) => m.TabsDemos),
)
const GalleryBreadcrumb = Component.lazy('Showcase.GalleryBreadcrumb', () =>
  import('./landing-gallery-details').then((m) => m.GalleryBreadcrumb),
)
const DialogDemos = Component.lazy('DialogDemos', () =>
  import('./overlay-demos').then((m) => m.DialogDemos),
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

export const LandingGallery = Html.component({
  name: 'Showcase.LandingGallery',
  props: Schema.Struct({ appearance: Appearance, search: AppearancePatch }),
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) => {
    const { appearance, search } = h.props
    const props = { appearance }
    const tile = <R>(
      slug: string,
      label: string,
      body: View.Children<never, R>,
      footprint = '',
      width = 'max-w-[420px]',
    ) =>
      h.article
        .attrs({ id: 'fluid-' + slug, 'data-component': 'fluid/' + slug })
        .class(
          'relative flex min-w-0 flex-col border border-border/60 overflow-clip showcase-card ' +
            (appearance.shape === 'sharp' ? 'rounded-[1px] ' : 'rounded-xl ') +
            footprint,
        )
        .children(
          h.div
            .attr('data-keyboard-scope', '')
            .class('flex min-h-0 flex-1 items-center justify-center px-6 py-6')
            .children(h.div.class('w-full min-w-0 ' + width).children(body)),
          h.div.class('shrink-0 border-t border-border/40').children(
            h.a
              .attr(
                'href',
                '/components/' + slug + Routes.print(Routes.Home({ search })).replace(/^\//, ''),
              )
              .attr('aria-label', 'View ' + label + ' documentation')
              .class(
                'group/link flex items-center gap-2 px-4 py-3 transition-colors duration-80 hover:bg-hover outline-none focus-visible:shadow-[inset_0_0_0_1px_var(--focus-ring,#6B97FF)]',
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
    const medium = 'md:col-span-2'
    const right = medium + ' xl:col-start-2'
    const large = medium + ' md:row-span-2'
    return h.section
      .attr('id', 'showcase-demo')
      .attr('aria-label', 'Interactive component gallery')
      .class('w-full max-w-[1200px] mx-auto px-6 pb-16')
      .children(
        h.div
          .class(
            'showcase-grid grid grid-cols-1 gap-3 md:grid-cols-2 md:auto-rows-[300px] md:grid-flow-dense xl:grid-cols-3',
          )
          .children(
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
              [ColorPickerDemo(h, { key: 'color', props })],
              large + ' xl:col-start-2',
            ),
            tile('switch', 'Switch', [GallerySwitch(h, { key: 'switch', props })]),
            tile('combobox', 'Combobox', [ComboboxDemos(h, { key: 'combo', props })]),
            tile('card', 'Card', [CardDemos(h, { key: 'card', props })], medium, 'max-w-[520px]'),
            tile('select', 'Select', [
              MenuDemos(h, { key: 'select', props: { ...props, kind: 'select' } }),
            ]),
            tile(
              'command-menu',
              'CommandMenu',
              [CommandDemos(h, { key: 'commands', props })],
              large + ' xl:col-start-2',
            ),
            tile('tooltip', 'Tooltip', [TooltipDemos(h, { key: 'tooltip', props })]),
            tile('badge', 'Badge', [
              h.div
                .class('flex flex-wrap justify-center gap-2')
                .children(
                  Badge(h, { ...appearance, children: ['Draft'] }),
                  Badge(h, { ...appearance, variant: 'dot', color: 'green', children: ['Open'] }),
                  Badge(h, { ...appearance, color: 'blue', children: ['In progress'] }),
                ),
            ]),
            tile('sidebar', 'Sidebar', [GallerySidebar(h, { key: 'sidebar', props })], large),
            tile('radio-group', 'RadioGroup', [
              ChoiceDemos(h, { key: 'radio', props: { ...props, kind: 'radio-group' } }),
            ]),
            tile('chat-message', 'ChatMessage', [ChatDemos(h, { key: 'chat', props })]),
            tile(
              'thinking-steps',
              'ThinkingSteps',
              [
                h.div
                  .class('[&>div]:grid-cols-1 [&>div>*]:min-w-0')
                  .children(ReasoningDemos(h, { key: 'steps', props })),
              ],
              large + ' xl:col-start-2',
            ),
            tile('tabs', 'Tabs', [TabsDemos(h, { key: 'tabs', props })]),
            tile('checkbox-group', 'CheckboxGroup', [
              GroupDemos(h, {
                key: 'checkboxes',
                props: { ...props, kind: 'checkbox-group', variant: 'gallery' },
              }),
            ]),
            tile(
              'ask-user-questions',
              'AskUserQuestions',
              [QuestionDemos(h, { key: 'questions', props })],
              large,
            ),
            tile('slider', 'Slider', [SliderDemos(h, { key: 'slider', props })]),
            tile('dropdown', 'Dropdown', [
              MenuDemos(h, { key: 'dropdown', props: { ...props, kind: 'dropdown' } }),
            ]),
            tile(
              'banner',
              'Banner',
              [BannerDemos(h, { key: 'banner', props })],
              right,
              'max-w-[440px]',
            ),
            tile('input-copy', 'InputCopy', [
              InputDemos(h, { key: 'copy', props: { ...props, kind: 'input-copy' } }),
            ]),
            tile(
              'accordion',
              'Accordion',
              [GroupDemos(h, { key: 'accordion', props: { ...props, kind: 'accordion' } })],
              medium,
            ),
            tile('input-group', 'InputGroup', [
              InputDemos(h, { key: 'inputs', props: { ...props, kind: 'input-group' } }),
            ]),
            tile(
              'carousel-dots',
              'CarouselDots',
              [CarouselDemos(h, { key: 'carousel', props })],
              large + ' xl:col-start-2',
            ),
            tile('button', 'Button', [
              h.div.class('flex flex-wrap justify-center gap-2').children(
                Button(h, {
                  shape: appearance.shape,
                  buttonSize: appearance.size,
                  children: ['Primary'],
                }),
                Button(h, {
                  shape: appearance.shape,
                  buttonSize: appearance.size,
                  variant: 'secondary',
                  children: ['Secondary'],
                }),
                Button(h, {
                  shape: appearance.shape,
                  buttonSize: appearance.size,
                  variant: 'tertiary',
                  children: ['Tertiary'],
                }),
              ),
            ]),
            tile('breadcrumb', 'Breadcrumb', [GalleryBreadcrumb(h, { key: 'breadcrumb', props })]),
            tile(
              'data-table',
              'DataTable',
              [DataTableDemos(h, { key: 'data', props })],
              large,
              'max-w-[640px]',
            ),
            tile('table', 'Table', [GalleryTable(h, { key: 'table', props })], medium),
            tile('dialog', 'Dialog', [DialogDemos(h, { key: 'dialog', props })]),
            tile('calendar', 'Calendar', [GalleryCalendar(h, { key: 'calendar', props })], right),
            tile('date-picker', 'DatePicker', [
              DateDemos(h, { key: 'dates', props: { ...props, kind: 'date-picker' } }),
            ]),
          ),
      )
  },
})
