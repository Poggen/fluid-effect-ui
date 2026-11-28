import { Command, Component, Head, Router, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { SidebarShell, SidebarTrigger } from '@effect-ui-visuals/fluid/sidebar'
import type { InputCopyWrite } from '@effect-ui-visuals/fluid/input-copy'
import { Schema } from 'effect'
import type { Scope } from 'effect'
import { Examples } from './examples'
import {
  AppearanceMenu,
  AppearancePatch,
  PreferenceKey,
  accentColor,
  appearanceFromSearch,
} from './preferences'
import { composition, home, installation, introduction } from './site-docs'
import { pages, Routes } from './routes'
import type { RouteValue } from './routes'
import { siteNavigation } from './site-navigation'
import { InstallPromptButton } from './install-prompt-button'

const LandingGallery = Component.lazy('Showcase.LandingGallery', () =>
  import('./landing-gallery').then(({ LandingGallery }) => LandingGallery),
)
const SystemDocs = Component.lazy('Showcase.SystemDocs', () =>
  import('./system-docs').then(({ SystemDocs }) => SystemDocs),
)

const RamkaDemos = Component.lazy('Showcase.RamkaDemos', () =>
  import('./ramka-demos').then(({ RamkaDemos }) => RamkaDemos),
)

const PreferencePanel = Schema.Struct({
  key: PreferenceKey,
  placement: Schema.Literals(['desktop', 'mobile']),
})
const Message = UiSchema.TaggedEnum({
  Navigated: { route: Routes },
  PreferenceOpen: { panel: PreferencePanel, open: Schema.Boolean },
  PreferenceChanged: { patch: AppearancePatch },
})
const Model = Schema.Struct({
  route: Routes,
  open: Schema.NullOr(PreferencePanel),
  pendingTheme: Schema.Boolean,
})
const title = (route: RouteValue) =>
  (pages.find((page) => page.route._tag === route._tag)?.name ?? 'Page unavailable') +
  ' · Effect UI Visuals'

export const App = Html.component({
  name: 'EffectUiShowcase',
  props: Schema.Struct({ route: Routes }),
  model: Model,
  message: Message,
}).make({
  init: ($) => ({ route: $.props.route, open: null, pendingTheme: false }),
  update: {
    Navigated: ($, { route }) => {
      const step = $.evolve({ route, pendingTheme: false })
      const changed =
        appearanceFromSearch($.model.route.search).theme !==
        appearanceFromSearch(route.search).theme
      return $.model.pendingTheme && changed && route._tag === $.model.route._tag
        ? step.viewTransition(['theme-change'])
        : step
    },
    PreferenceOpen: ($, { panel, open }) =>
      $.evolve({
        open: open
          ? panel
          : panel.key === $.model.open?.key && panel.placement === $.model.open.placement
            ? null
            : $.model.open,
      }),
    PreferenceChanged: ($, { patch }) => {
      const { route } = $.model
      const pendingTheme =
        patch.theme !== undefined && patch.theme !== appearanceFromSearch(route.search).theme
      return $.evolve({ open: null, pendingTheme }).run(
        Router.patchSearch(Routes, route, patch).pipe(Command.asNoop),
      )
    },
  },
  subscriptions: ({ model: { route } }) => [
    Router.subscription(Routes, route, (next) => Message.Navigated({ route: next })),
  ],
  head: ({ model }) => [Head.title(title(model.route))],
  view: (h, { route, open }) => {
    const appearance = appearanceFromSearch(route.search)
    const search = Schema.decodeUnknownSync(AppearancePatch)(route.search)
    const themeClass = appearance.theme === 'system' ? '' : appearance.theme
    const navigation = (placement: typeof PreferencePanel.Type.placement) =>
      siteNavigation(h, { appearance, search, current: route._tag, placement })
    const preferences = (placement: typeof PreferencePanel.Type.placement) =>
      h.div.children(
        AppearanceMenu(h, {
          selected: appearance,
          open: open?.placement === placement ? open.key : null,
          onOpen: (key, open) => Message.PreferenceOpen({ panel: { key, placement }, open }),
          onChange: (patch) => Message.PreferenceChanged({ patch }),
        }),
        InstallPromptButton(h, {
          key: 'install-' + placement,
          props: { search, className: 'mt-4 w-full' },
        }),
      )
    return h.div
      .attrs({
        'data-showcase': '',
        'data-size': appearance.size,
        'data-shape': appearance.shape,
        'data-font': appearance.font,
      })
      .class(`bg-background text-foreground min-h-screen w-full ${themeClass}`)
      .style({
        '--fluid-accent': accentColor(appearance.accent),
        '--focus-ring': 'var(--fluid-accent)',
      })
      .children(
        h.a
          .attr('href', '#main-content')
          .class(
            'sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:bg-background focus:p-2',
          )
          .children('Skip to content'),
        h.header
          .class(
            'fixed left-4 top-4 z-[calc(var(--z-sticky,30)+1)] bg-background/70 backdrop-blur-md xl:hidden',
          )
          .children(
            SidebarShell<typeof Message.Type, Router.Push | Scope.Scope | InputCopyWrite>(h, {
              key: 'pages-' + route._tag,
              props: { id: 'site-pages', mobileBreakpoint: 1280, persist: false, shortcut: null },
              className: 'w-auto overflow-visible',
              title: 'Pages and customization',
              showCloseButton: true,
              content: () => [],
              mobileContent: () => [
                h.div.class('shrink-0 px-3 pt-8').children(preferences('mobile')),
                ...navigation('mobile'),
              ],
              inset: (parts) => [SidebarTrigger(h, { parts, compact: true })],
            }),
          ),
        h.div
          .class('grid min-h-svh grid-cols-1 max-sm:pt-12 xl:grid-cols-[264px_minmax(0,1fr)_272px]')
          .children(
            h.aside
              .attr('aria-label', 'Documentation navigation')
              .class(
                'sticky top-0 ml-2 hidden h-svh min-h-0 flex-col self-start overflow-hidden xl:flex',
              )
              .children(...navigation('desktop')),
            h.main
              .id('main-content')
              .attr('tabindex', '-1')
              .class(
                route._tag === 'Home'
                  ? 'mx-auto w-full min-w-0 max-w-[1200px]'
                  : 'mx-auto w-full min-w-0 max-w-[680px]',
              )
              .children(
                Routes.match(route, {
                  Home: () => [
                    home(h, search),
                    LandingGallery(h, { key: 'landing-gallery', props: { appearance, search } }),
                  ],
                  Introduction: () => introduction(h, search),
                  Blocks: () => composition(h, appearance),
                  Installation: () => installation(h, appearance),
                  Button: () =>
                    Examples(h, { key: 'button', props: { doc: 'button', appearance } }),
                  Switch: () =>
                    Examples(h, { key: 'switch', props: { doc: 'switch', appearance } }),
                  Badge: () => Examples(h, { key: 'badge', props: { doc: 'badge', appearance } }),
                  Input: () => Examples(h, { key: 'input', props: { doc: 'input', appearance } }),
                  ColorPicker: () =>
                    Examples(h, {
                      key: 'color-picker',
                      props: { doc: 'color-picker', appearance },
                    }),
                  Textarea: () =>
                    Examples(h, { key: 'textarea', props: { doc: 'textarea', appearance } }),
                  Dialog: () =>
                    Examples(h, { key: 'dialog', props: { doc: 'dialog', appearance } }),
                  Tabs: () => Examples(h, { key: 'tabs', props: { doc: 'tabs', appearance } }),
                  Breadcrumb: () =>
                    Examples(h, { key: 'breadcrumb', props: { doc: 'breadcrumb', appearance } }),
                  Checkbox: () =>
                    Examples(h, { key: 'checkbox', props: { doc: 'checkbox', appearance } }),
                  RadioGroup: () =>
                    Examples(h, { key: 'radio-group', props: { doc: 'radio-group', appearance } }),
                  Accordion: () =>
                    Examples(h, { key: 'accordion', props: { doc: 'accordion', appearance } }),
                  Banner: () =>
                    Examples(h, { key: 'banner', props: { doc: 'banner', appearance } }),
                  Card: () => Examples(h, { key: 'card', props: { doc: 'card', appearance } }),
                  CheckboxGroup: () =>
                    Examples(h, {
                      key: 'checkbox-group',
                      props: { doc: 'checkbox-group', appearance },
                    }),
                  Dropdown: () =>
                    Examples(h, { key: 'dropdown', props: { doc: 'dropdown', appearance } }),
                  Field: () => Examples(h, { key: 'field', props: { doc: 'field', appearance } }),
                  Select: () =>
                    Examples(h, { key: 'select', props: { doc: 'select', appearance } }),
                  Slider: () =>
                    Examples(h, { key: 'slider', props: { doc: 'slider', appearance } }),
                  Table: () => Examples(h, { key: 'table', props: { doc: 'table', appearance } }),
                  Tooltip: () =>
                    Examples(h, { key: 'tooltip', props: { doc: 'tooltip', appearance } }),
                  Bar: () => Examples(h, { key: 'bar', props: { doc: 'bar', appearance } }),
                  Candlestick: () =>
                    Examples(h, { key: 'candlestick', props: { doc: 'candlestick', appearance } }),
                  Composed: () =>
                    Examples(h, { key: 'composed', props: { doc: 'composed', appearance } }),
                  Calendar: () =>
                    Examples(h, { key: 'calendar', props: { doc: 'calendar', appearance } }),
                  DatePicker: () =>
                    Examples(h, { key: 'date-picker', props: { doc: 'date-picker', appearance } }),
                  Combobox: () =>
                    Examples(h, { key: 'combobox', props: { doc: 'combobox', appearance } }),
                  ContextMenu: () =>
                    Examples(h, {
                      key: 'context-menu',
                      props: { doc: 'context-menu', appearance },
                    }),
                  Sidebar: () =>
                    Examples(h, { key: 'sidebar', props: { doc: 'sidebar', appearance } }),
                  ScrollArea: () =>
                    Examples(h, { key: 'scroll-area', props: { doc: 'scroll-area', appearance } }),
                  DataTable: () =>
                    Examples(h, { key: 'data-table', props: { doc: 'data-table', appearance } }),
                  Funnel: () =>
                    Examples(h, { key: 'funnel', props: { doc: 'funnel', appearance } }),
                  Heatmap: () =>
                    Examples(h, { key: 'heatmap', props: { doc: 'heatmap', appearance } }),
                  Sankey: () =>
                    Examples(h, { key: 'sankey', props: { doc: 'sankey', appearance } }),
                  InputCopy: () =>
                    Examples(h, { key: 'input-copy', props: { doc: 'input-copy', appearance } }),
                  InputGroup: () =>
                    Examples(h, { key: 'input-group', props: { doc: 'input-group', appearance } }),
                  FluidHover: () =>
                    SystemDocs(h, {
                      key: 'fluid-hover',
                      props: { slug: 'fluid-hover', appearance },
                    }),
                  Motion: () =>
                    SystemDocs(h, { key: 'motion', props: { slug: 'motion', appearance } }),
                  Reveal: () =>
                    SystemDocs(h, { key: 'reveal', props: { slug: 'reveal', appearance } }),
                  Scrollbars: () =>
                    SystemDocs(h, { key: 'scrollbars', props: { slug: 'scrollbars', appearance } }),
                  Sizes: () =>
                    SystemDocs(h, { key: 'sizes', props: { slug: 'sizes', appearance } }),
                  Skill: () =>
                    SystemDocs(h, { key: 'skill', props: { slug: 'skill', appearance } }),
                  Surfaces: () =>
                    SystemDocs(h, { key: 'surfaces', props: { slug: 'surfaces', appearance } }),
                  Typography: () =>
                    SystemDocs(h, { key: 'typography', props: { slug: 'typography', appearance } }),
                  Scatter: () =>
                    Examples(h, { key: 'scatter', props: { doc: 'scatter', appearance } }),
                  CodeBlock: () =>
                    Examples(h, { key: 'code-block', props: { doc: 'code-block', appearance } }),
                  Radar: () => Examples(h, { key: 'radar', props: { doc: 'radar', appearance } }),
                  CarouselDots: () =>
                    Examples(h, {
                      key: 'carousel-dots',
                      props: { doc: 'carousel-dots', appearance },
                    }),
                  ThinkingIndicator: () =>
                    Examples(h, {
                      key: 'thinking-indicator',
                      props: { doc: 'thinking-indicator', appearance },
                    }),
                  LiveLine: () =>
                    Examples(h, { key: 'live-line', props: { doc: 'live-line', appearance } }),
                  Brush: () => Examples(h, { key: 'brush', props: { doc: 'brush', appearance } }),
                  Sunburst: () =>
                    Examples(h, { key: 'sunburst', props: { doc: 'sunburst', appearance } }),
                  Choropleth: () =>
                    Examples(h, { key: 'choropleth', props: { doc: 'choropleth', appearance } }),
                  ChatMessage: () =>
                    Examples(h, {
                      key: 'chat-message',
                      props: { doc: 'chat-message', appearance },
                    }),
                  Legend: () =>
                    Examples(h, { key: 'legend', props: { doc: 'legend', appearance } }),
                  TooltipBox: () =>
                    Examples(h, { key: 'tooltip-box', props: { doc: 'tooltip-box', appearance } }),
                  SeriesPointMarker: () =>
                    Examples(h, {
                      key: 'series-point-marker',
                      props: { doc: 'series-point-marker', appearance },
                    }),
                  BarSkeleton: () =>
                    Examples(h, {
                      key: 'bar-skeleton',
                      props: { doc: 'bar-skeleton', appearance },
                    }),
                  ThinkingSteps: () =>
                    Examples(h, {
                      key: 'thinking-steps',
                      props: { doc: 'thinking-steps', appearance },
                    }),
                  AskUserQuestions: () =>
                    Examples(h, {
                      key: 'ask-user-questions',
                      props: { doc: 'ask-user-questions', appearance },
                    }),
                  CommandMenu: () =>
                    Examples(h, {
                      key: 'command-menu',
                      props: { doc: 'command-menu', appearance },
                    }),
                  InputMessage: () =>
                    Examples(h, {
                      key: 'input-message',
                      props: { doc: 'input-message', appearance },
                    }),
                  Gauge: () => Examples(h, { key: 'gauge', props: { doc: 'gauge', appearance } }),
                  Line: () => Examples(h, { key: 'line', props: { doc: 'line', appearance } }),
                  Area: () => Examples(h, { key: 'area', props: { doc: 'area', appearance } }),
                  Pie: () => Examples(h, { key: 'pie', props: { doc: 'pie', appearance } }),
                  Ring: () => Examples(h, { key: 'ring', props: { doc: 'ring', appearance } }),
                  StatFlow: () =>
                    Examples(h, { key: 'stat-flow', props: { doc: 'stat-flow', appearance } }),
                  Maximize: () =>
                    Examples(h, { key: 'maximize', props: { doc: 'maximize', appearance } }),
                  Gallery: (route) => RamkaDemos(h, { props: { route } }),
                  NotFound: () => h.h1.children('Page unavailable in this preview'),
                }),
              ),
            h.div
              .class('sticky top-4 mt-4 mr-4 hidden min-w-0 self-start xl:block')
              .children(preferences('desktop')),
          ),
      )
  },
})
