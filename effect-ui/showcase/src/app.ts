import { Command, Component, Head, Mount, Router, UiSchema } from 'effect/ui'
import { Html, HtmlHead } from 'effect/ui/html'
import { SidebarShell, SidebarTrigger } from '@effect-ui-visuals/fluid/sidebar'
import type { InputCopyWrite } from '@effect-ui-visuals/fluid/input-copy'
import { Effect, Queue, Schema, Stream } from 'effect'
import type { Scope } from 'effect'
import {
  Accent,
  AccentHex,
  AppearanceMenu,
  AppearancePatch,
  PreferenceKey,
  PreferenceShortcut,
  FontFamily,
  FontStyle,
  loadHeadingFonts,
  accentColor,
  appearanceFromSearch,
  cyclePreference,
} from './preferences'
import { composition, home, installation, introduction } from './site-docs'
import { pages, pageKey, Routes } from './routes'
import type { RouteValue } from './routes'
import { siteNavigation } from './site-navigation'
import { InstallPromptButton } from './install-prompt-button'

const LandingGallery = Component.lazy('Showcase.LandingGallery', () =>
  import('./landing-gallery').then(({ LandingGallery }) => LandingGallery),
)
const loadExamples = () => import('./examples')
const Examples = Component.lazy('Showcase.ComponentExamples', () =>
  loadExamples().then(({ Examples }) => Examples),
)
const ButtonDocumentation = Component.lazy('Showcase.ButtonDocumentation', () =>
  import('./button-demos').then(({ ButtonDocumentation }) => ButtonDocumentation),
)
const BreadcrumbDocumentation = Component.lazy('Showcase.BreadcrumbDocumentation', () =>
  import('./breadcrumb-playground').then(({ BreadcrumbDocumentation }) => BreadcrumbDocumentation),
)
const CalendarDocumentation = Component.lazy('Showcase.CalendarDocumentation', () =>
  import('./calendar-playground').then(({ CalendarDocumentation }) => CalendarDocumentation),
)
const DatePickerDocumentation = Component.lazy('Showcase.DatePickerDocumentation', () =>
  import('./date-picker-playground').then(({ DatePickerDocumentation }) => DatePickerDocumentation),
)
const DropdownDocumentation = Component.lazy('Showcase.DropdownPlayground', () =>
  import('./dropdown-playground').then(({ DropdownPlayground }) => DropdownPlayground),
)
const ComboboxDocumentation = Component.lazy('Showcase.ComboboxDocumentation', () =>
  import('./combobox-playground').then(({ ComboboxDocumentation }) => ComboboxDocumentation),
)
const AccordionPlayground = Component.lazy('Showcase.AccordionPlayground', () =>
  import('./accordion-playground').then(({ AccordionPlayground }) => AccordionPlayground),
)
const BannerPlayground = Component.lazy('Showcase.BannerPlayground', () =>
  import('./banner-playground').then(({ BannerPlayground }) => BannerPlayground),
)
const CardPlayground = Component.lazy('Showcase.CardPlayground', () =>
  import('./card-playground').then(({ CardPlayground }) => CardPlayground),
)
const CommandDocumentation = Component.lazy('Showcase.CommandSpecimen', () =>
  import('./command-specimens').then(({ CommandSpecimen }) => CommandSpecimen),
)
const DataTableDocumentation = Component.lazy('Showcase.DataTableDocumentation', () =>
  import('./table-documentation').then(({ DataTableDocumentation }) => DataTableDocumentation),
)
const SidebarDocumentation = Component.lazy('Showcase.SidebarDocumentation', () =>
  import('./sidebar-advanced-demos').then(({ SidebarAdvancedDemos }) => SidebarAdvancedDemos),
)
const SystemDocs = Component.lazy('Showcase.SystemDocs', () =>
  import('./system-docs').then(({ SystemDocs }) => SystemDocs),
)
const TypographyHeadingControl = Component.lazy('Showcase.TypographyHeadingControl', () =>
  import('./system-typography-demos').then(
    ({ TypographyHeadingControl }) => TypographyHeadingControl,
  ),
)

const RamkaDemos = Component.lazy('Showcase.RamkaDemos', () =>
  import('./ramka-demos').then(({ RamkaDemos }) => RamkaDemos),
)

const loadMapcnDocs = () => import('./mapcn-documentation')
const MapcnOverview = Component.lazy('Showcase.MapcnOverview', () =>
  loadMapcnDocs().then(({ MapcnOverview }) => MapcnOverview),
)
const MapcnDocumentation = Component.lazy('Showcase.MapcnDocumentation', () =>
  loadMapcnDocs().then(({ MapcnDocumentation }) => MapcnDocumentation),
)

const HeadingFontBrowser = Component.lazy('Showcase.HeadingFontBrowser', () =>
  loadHeadingFonts().then(({ HeadingFontBrowser }) => HeadingFontBrowser),
)
const HeadingFontResources = Component.lazy('Showcase.HeadingFontResources', () =>
  loadHeadingFonts().then(({ HeadingFontResources }) => HeadingFontResources),
)

export function preloadDocumentation(pathname: string) {
  const [, section, slug] = pathname.split('/')
  if (pathname === '/') return LandingGallery.preload()
  if (section === 'typography')
    return Promise.all([SystemDocs.preload(), TypographyHeadingControl.preload()])
  if (section !== undefined && systemSlugs.has(section)) return SystemDocs.preload()
  if (section === 'ramka' && slug === 'lightbox') return RamkaDemos.preload()
  if (section === 'mapcn')
    return !slug
      ? MapcnOverview.preload()
      : Promise.all([
          MapcnDocumentation.preload(),
          loadMapcnDocs().then(({ preloadMapcnExample }) => preloadMapcnExample(slug)),
        ])
  const isExample =
    section === 'components' || section === 'charts' || (section === 'ramka' && slug === 'maximize')
  if (!isExample || slug === undefined) return
  const api =
    slug !== 'maximize' && loadExamples().then(({ preloadApiReference }) => preloadApiReference())
  if (slug === 'button') return Promise.all([ButtonDocumentation.preload(), api])
  if (slug === 'breadcrumb') return Promise.all([BreadcrumbDocumentation.preload(), api])
  return loadExamples().then(
    ({ preloadExample }) =>
      Promise.all([
        Examples.preload(),
        preloadExample(slug),
        api,
        slug === 'calendar' && CalendarDocumentation.preload(),
        slug === 'date-picker' && DatePickerDocumentation.preload(),
        slug === 'dropdown' && DropdownDocumentation.preload(),
        slug === 'combobox' && ComboboxDocumentation.preload(),
        slug === 'accordion' && AccordionPlayground.preload(),
        slug === 'banner' && BannerPlayground.preload(),
        slug === 'card' && CardPlayground.preload(),
        slug === 'command-menu' && CommandDocumentation.preload(),
        slug === 'data-table' && DataTableDocumentation.preload(),
        slug === 'sidebar' && SidebarDocumentation.preload(),
      ]),
    () => undefined,
  )
}

const systemSlugs = new Set([
  'fluid-hover',
  'motion',
  'reveal',
  'scrollbars',
  'sizes',
  'skill',
  'surfaces',
  'typography',
])

const PreferencePanel = Schema.Struct({
  key: PreferenceKey,
  placement: Schema.Literals(['desktop', 'mobile', 'typography']),
})
const Message = UiSchema.TaggedEnum({
  Navigated: { route: Routes },
  PreferenceOpen: { panel: PreferencePanel, open: Schema.Boolean },
  PreferenceChanged: { patch: AppearancePatch },
  PreferenceCycled: { key: PreferenceShortcut },
  BrowseHeadingFonts: {},
  AccentPreviewed: { value: AccentHex },
  AccentChosen: { value: Accent },
  DismissHeadingFonts: {},
  ClosedHeadingFonts: {},
  PickedHeadingFont: { family: FontFamily, italic: Schema.optionalKey(FontStyle) },
})
const ListenForPreferenceShortcuts = Mount.makeStream(
  'Showcase/PreferenceShortcuts',
  {},
  (node: HTMLDivElement) =>
    Stream.callback<typeof Message.cases.PreferenceCycled.Type>((queue) => {
      const document = node.ownerDocument
      const keyboardScope =
        '[data-keyboard-scope],input,textarea,select,[contenteditable]:not([contenteditable="false"]),[role="menu"],[role="dialog"],[role="listbox"],[role="combobox"]'
      const keydown = (event: KeyboardEvent) => {
        if (
          event.defaultPrevented ||
          event.isComposing ||
          event.repeat ||
          event.altKey ||
          event.ctrlKey ||
          event.metaKey
        )
          return
        const target = document.activeElement
        if (
          target?.closest(keyboardScope) ||
          document.querySelector('dialog[open][aria-modal="true"], [role="dialog"][data-open]')
        )
          return
        const key = event.key.toLowerCase()
        if (!Schema.is(PreferenceShortcut)(key)) return
        event.preventDefault()
        Queue.offerUnsafe(queue, Message.PreferenceCycled({ key }))
      }
      return Effect.acquireRelease(
        Effect.sync(() => document.addEventListener('keydown', keydown)),
        () => Effect.sync(() => document.removeEventListener('keydown', keydown)),
      )
    }),
)
const Model = Schema.Struct({
  route: Routes,
  open: Schema.NullOr(PreferencePanel),
  pendingTheme: Schema.Boolean,
  fontPicker: Schema.Literals(['unmounted', 'open', 'closing']),
  accentDraft: Schema.NullOr(Accent),
})
const title = (route: RouteValue) =>
  (pages.find((page) => pageKey(page.route) === pageKey(route))?.name ?? 'Page unavailable') +
  ' · Effect UI Visuals'

export const App = Html.component({
  name: 'EffectUiShowcase',
  props: Schema.Struct({ route: Routes }),
  model: Model,
  message: Message,
}).make({
  init: ($) => ({
    route: $.props.route,
    open: null,
    pendingTheme: false,
    fontPicker: 'unmounted',
    accentDraft: null,
  }),
  update: {
    Navigated: ($, { route }) => {
      const samePage = pageKey(route) === pageKey($.model.route)
      const accentDraft =
        samePage && route.search.accent !== $.model.accentDraft ? $.model.accentDraft : null
      const step = $.evolve({ route, pendingTheme: false, accentDraft })
      const changed =
        appearanceFromSearch($.model.route.search).theme !==
        appearanceFromSearch(route.search).theme
      return $.model.pendingTheme && changed && samePage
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
    AccentPreviewed: ($, { value }) =>
      $.model.accentDraft === value ? $.model : $.evolve({ accentDraft: value }),
    AccentChosen: ($, { value }) => {
      const { route } = $.model
      if (appearanceFromSearch(route.search).accent === value)
        return $.evolve({ accentDraft: null })
      return $.evolve({ accentDraft: value }).run(
        Router.patchSearch(Routes, route, { accent: value }).pipe(Command.asNoop),
      )
    },
    BrowseHeadingFonts: ($) => $.evolve({ open: null, fontPicker: 'open' }),
    DismissHeadingFonts: ($) =>
      $.model.fontPicker === 'open' ? $.evolve({ fontPicker: 'closing' }) : $.model,
    ClosedHeadingFonts: ($) =>
      $.model.fontPicker === 'closing' ? $.evolve({ fontPicker: 'unmounted' }) : $.model,
    PickedHeadingFont: ($, { family, italic }) =>
      $.evolve({ fontPicker: 'closing' }).run(
        Router.patchSearch(Routes, $.model.route, {
          font: 'custom',
          family,
          weight: 'auto',
          fontStyle: italic ?? 'normal',
        }).pipe(Command.asNoop),
      ),
    PreferenceChanged: ($, { patch }) => {
      const { route } = $.model
      const pendingTheme =
        patch.theme !== undefined && patch.theme !== appearanceFromSearch(route.search).theme
      return $.evolve({ open: null, pendingTheme, accentDraft: null }).run(
        Router.patchSearch(Routes, route, patch).pipe(Command.asNoop),
      )
    },
    PreferenceCycled: ($, { key }) => {
      const { route, open, fontPicker } = $.model
      if (open !== null || fontPicker !== 'unmounted') return $.model
      const patch = cyclePreference(key, route.search)
      return $.evolve({ pendingTheme: key === 't', accentDraft: null }).run(
        Router.patchSearch(Routes, route, patch).pipe(Command.asNoop),
      )
    },
  },
  subscriptions: ({ model: { route } }) => [
    Router.subscription(Routes, route, (next) => Message.Navigated({ route: next })),
  ],
  head: ({ model }) => [Head.title(title(model.route)), HtmlHead.lang('en')],
  view: (h, { route, open, fontPicker, accentDraft }) => {
    const hasPlaygroundRail =
      route._tag === 'Button' ||
      route._tag === 'Breadcrumb' ||
      route._tag === 'Calendar' ||
      route._tag === 'DatePicker' ||
      route._tag === 'Dropdown' ||
      route._tag === 'Combobox' ||
      route._tag === 'Accordion' ||
      route._tag === 'Banner' ||
      route._tag === 'Card' ||
      route._tag === 'CommandMenu' ||
      route._tag === 'DataTable' ||
      route._tag === 'Sidebar'
    const chartPath = Routes.printPath(route).startsWith('/charts/')
    const appearance = appearanceFromSearch(route.search)
    const search = Schema.decodeUnknownSync(AppearancePatch)(route.search)
    const themeClass = appearance.theme === 'system' ? '' : appearance.theme
    const customFamily = appearance.font === 'custom' ? appearance.family : undefined
    const navigation = (placement: 'desktop' | 'mobile') =>
      siteNavigation(h, { appearance, search, current: pageKey(route), placement })
    const preferences = (placement: 'desktop' | 'mobile') =>
      h.div.children(
        AppearanceMenu(h, {
          selected: accentDraft === null ? appearance : { ...appearance, accent: accentDraft },
          open: open?.placement === placement ? open.key : null,
          onOpen: (key, open) => Message.PreferenceOpen({ panel: { key, placement }, open }),
          onChange: (patch) => Message.PreferenceChanged({ patch }),
          onBrowseFonts: Message.BrowseHeadingFonts,
          placement,
          onAccentDraft: (value) => Message.AccentPreviewed({ value }),
          onAccentChosen: (value) => Message.AccentChosen({ value }),
        }),
        InstallPromptButton(h, {
          key: 'install-' + placement,
          props: { search, className: 'mt-4 w-full' },
        }),
      )
    return h.div
      .onMount(ListenForPreferenceShortcuts({}))
      .attrs({
        'data-showcase': '',
        'data-size': appearance.size,
        'data-shape': appearance.shape,
        'data-font': appearance.font,
      })
      .class(`bg-background text-foreground min-h-screen w-full ${themeClass}`)
      .style({
        '--fluid-accent': accentColor(accentDraft ?? appearance.accent),
        '--focus-ring': 'var(--fluid-accent)',
        ...(customFamily !== undefined && {
          '--font-custom': `"${customFamily}"`,
          '--font-custom-style': appearance.fontStyle ?? 'normal',
          ...(appearance.weight !== 'auto' && { '--font-custom-weight': appearance.weight }),
        }),
      })
      .children(
        customFamily !== undefined &&
          HeadingFontResources(h, { key: 'heading-font-style', props: { family: customFamily } }),
        fontPicker !== 'unmounted' &&
          HeadingFontBrowser(h, {
            key: 'heading-font-picker',
            props: {
              open: fontPicker === 'open',
              shape: appearance.shape,
              size: appearance.size,
              ...(appearance.family !== undefined && { current: appearance.family }),
            },
            onEmit: {
              Picked: Message.PickedHeadingFont,
              Dismissed: () => Message.DismissHeadingFonts(),
              SettledClosed: () => Message.ClosedHeadingFonts(),
            },
          }),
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
              key: 'pages-' + pageKey(route),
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
              .children(
                chartPath &&
                  h.details
                    .class('shrink-0 mx-2 py-3 border-b border-border')
                    .children(
                      h.summary
                        .class('cursor-pointer px-2 text-site-caption')
                        .children('Make them yours'),
                      h.div.class('pt-3').children(preferences('desktop')),
                    ),
                ...navigation('desktop'),
              ),
            h.main
              .id('main-content')
              .attr('tabindex', '-1')
              .class(
                route._tag === 'Home'
                  ? 'mx-auto w-full min-w-0 max-w-[1200px]'
                  : hasPlaygroundRail || chartPath
                    ? 'w-full min-w-0 xl:col-span-2'
                    : 'mx-auto w-full min-w-0 max-w-[680px]',
              )
              .children(
                Routes.match(route, {
                  Home: () => [
                    home(h, search),
                    LandingGallery(h, {
                      key: 'landing-gallery',
                      props: { appearance, search },
                      onEmit: {
                        AccentPreviewed: Message.AccentPreviewed,
                        AccentChosen: Message.AccentChosen,
                      },
                    }),
                  ],
                  Introduction: () => introduction(h, search),
                  Blocks: () => composition(h, appearance),
                  Installation: () => installation(h, appearance),
                  Button: () =>
                    ButtonDocumentation(h, {
                      key: 'button',
                      props: { appearance },
                      slots: { desktopPreferences: preferences('desktop') },
                    }),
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
                    BreadcrumbDocumentation(h, {
                      key: 'breadcrumb',
                      props: { appearance },
                      slots: { desktopPreferences: preferences('desktop') },
                    }),
                  Checkbox: () =>
                    Examples(h, { key: 'checkbox', props: { doc: 'checkbox', appearance } }),
                  RadioGroup: () =>
                    Examples(h, { key: 'radio-group', props: { doc: 'radio-group', appearance } }),
                  Accordion: () =>
                    AccordionPlayground(h, {
                      key: 'accordion',
                      props: { appearance },
                      slots: { desktopPreferences: preferences('desktop') },
                    }),
                  Banner: () =>
                    BannerPlayground(h, {
                      key: 'banner',
                      props: { appearance },
                      slots: { desktopPreferences: preferences('desktop') },
                    }),
                  Card: () =>
                    CardPlayground(h, {
                      key: 'card',
                      props: { appearance },
                      slots: { desktopPreferences: preferences('desktop') },
                    }),
                  CheckboxGroup: () =>
                    Examples(h, {
                      key: 'checkbox-group',
                      props: { doc: 'checkbox-group', appearance },
                    }),
                  Dropdown: () =>
                    DropdownDocumentation(h, {
                      key: 'dropdown',
                      props: { appearance, withRail: true },
                      slots: { desktopPreferences: preferences('desktop') },
                    }),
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
                    CalendarDocumentation(h, {
                      key: 'calendar',
                      props: { appearance },
                      slots: { desktopPreferences: preferences('desktop') },
                    }),
                  DatePicker: () =>
                    DatePickerDocumentation(h, {
                      key: 'date-picker',
                      props: { appearance },
                      slots: { desktopPreferences: preferences('desktop') },
                    }),
                  Combobox: () =>
                    ComboboxDocumentation(h, {
                      key: 'combobox',
                      props: { appearance, withRail: true },
                      slots: { desktopPreferences: preferences('desktop') },
                    }),
                  ContextMenu: () =>
                    Examples(h, {
                      key: 'context-menu',
                      props: { doc: 'context-menu', appearance },
                    }),
                  Sidebar: () =>
                    SidebarDocumentation(h, {
                      key: 'sidebar',
                      props: { appearance, variant: 'playground' },
                      slots: { desktopPreferences: preferences('desktop') },
                    }),
                  ScrollArea: () =>
                    Examples(h, { key: 'scroll-area', props: { doc: 'scroll-area', appearance } }),
                  DataTable: () =>
                    DataTableDocumentation(h, {
                      key: 'data-table',
                      props: { appearance, variant: 'playground' },
                      slots: { desktopPreferences: preferences('desktop') },
                    }),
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
                    SystemDocs(h, {
                      key: 'typography',
                      props: { slug: 'typography', appearance },
                      slots: {
                        typographyHeadingFont: TypographyHeadingControl(h, {
                          props: {
                            appearance,
                            weightOpen: open?.key === 'weight' && open.placement === 'typography',
                          },
                          onEmit: {
                            Changed: Message.PreferenceChanged,
                            WeightOpen: ({ open }) =>
                              Message.PreferenceOpen({
                                panel: { key: 'weight', placement: 'typography' },
                                open,
                              }),
                            Browse: () => Message.BrowseHeadingFonts(),
                          },
                        }),
                      },
                    }),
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
                    CommandDocumentation(h, {
                      key: 'command-menu',
                      props: { appearance, variant: 'playground', withRail: true },
                      slots: { desktopPreferences: preferences('desktop') },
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
                  PatternArea: () =>
                    Examples(h, { key: 'patternarea', props: { doc: 'patternarea', appearance } }),
                  BarDepth: () =>
                    Examples(h, { key: 'bardepth', props: { doc: 'bardepth', appearance } }),
                  BarSquares: () =>
                    Examples(h, { key: 'barsquares', props: { doc: 'barsquares', appearance } }),
                  ReferenceArea: () =>
                    Examples(h, {
                      key: 'reference-area',
                      props: { doc: 'reference-area', appearance },
                    }),
                  Projection: () =>
                    Examples(h, { key: 'projection', props: { doc: 'projection', appearance } }),
                  Segment: () =>
                    Examples(h, { key: 'segment', props: { doc: 'segment', appearance } }),
                  Markers: () =>
                    Examples(h, { key: 'markers', props: { doc: 'markers', appearance } }),
                  ChartComposition: () =>
                    Examples(h, { key: 'composition', props: { doc: 'composition', appearance } }),
                  ProfitLossLine: () =>
                    Examples(h, {
                      key: 'profit-loss-line',
                      props: { doc: 'profit-loss-line', appearance },
                    }),
                  Sparkline: () =>
                    Examples(h, { key: 'sparkline', props: { doc: 'sparkline', appearance } }),
                  ParticleLine: () =>
                    Examples(h, {
                      key: 'particle-line',
                      props: { doc: 'particle-line', appearance },
                    }),
                  Band: () => Examples(h, { key: 'band', props: { doc: 'band', appearance } }),
                  Weekends: () =>
                    Examples(h, { key: 'weekends', props: { doc: 'weekends', appearance } }),
                  Deadline: () =>
                    Examples(h, { key: 'deadline', props: { doc: 'deadline', appearance } }),
                  TrendLine: () =>
                    Examples(h, { key: 'trend-line', props: { doc: 'trend-line', appearance } }),
                  RadialChart: () =>
                    Examples(h, {
                      key: 'radial-chart',
                      props: { doc: 'radial-chart', appearance },
                    }),
                  Maximize: () =>
                    Examples(h, { key: 'maximize', props: { doc: 'maximize', appearance } }),
                  Gallery: (route) => RamkaDemos(h, { props: { route, appearance } }),
                  Mapcn: () => MapcnOverview(h, { key: 'mapcn', props: { appearance } }),
                  MapcnExample: ({ params: { id } }) =>
                    MapcnDocumentation(h, { key: id, props: { id, appearance } }),
                  NotFound: () => h.h1.children('Page unavailable in this preview'),
                }),
              ),
            !hasPlaygroundRail &&
              !chartPath &&
              h.div
                .class('sticky top-4 mt-4 mr-4 hidden min-w-0 self-start xl:block')
                .children(preferences('desktop')),
          ),
      )
  },
})
