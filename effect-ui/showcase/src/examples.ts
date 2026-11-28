import { Component, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { CodeBlock } from '@effect-ui-visuals/fluid/code-block'
import { ThinkingIndicator } from '@effect-ui-visuals/fluid/thinking-indicator'
import { Tabs } from '@effect-ui-visuals/fluid/tabs'
import { Schema } from 'effect'
import { CarouselDemos } from './carousel-demos'
import { BannerDemos, CardDemos, TooltipDemos, fieldDemo, tableDemo } from './composition-demos'
import { GroupDemos, MenuDemos, SliderDemos } from './control-demos'
import { buttonDemos, SwitchDemos } from './demos'
import { badgeDemos, ChoiceDemos, FieldDemos } from './form-demos'
import { BreadcrumbDemos, DialogDemos, TabsDemos } from './overlay-demos'
import { SidebarDemos } from './sidebar-demos'
import { ChatDemos } from './transcript-demos'
import { ReasoningDemos } from './thinking-steps-demos'
import { CommandDemos, QuestionDemos } from './question-demos'
import { ComposerDemos } from './composer-demos'
import { Appearance } from './preferences'

const ChartDemo = Component.lazy('Showcase.ChartDemo', () =>
  import('./chart-demos').then(({ ChartDemo }) => ChartDemo),
)
const GaugeDemo = Component.lazy('Showcase.GaugeDemo', () =>
  import('./chart-demos').then(({ GaugeDemo }) => GaugeDemo),
)
const PolarDemo = Component.lazy('Showcase.PolarDemo', () =>
  import('./polar-demo').then(({ PolarDemo }) => PolarDemo),
)
const CartesianDemo = Component.lazy('Showcase.CartesianDemo', () =>
  import('./cartesian-demo').then(({ CartesianDemo }) => CartesianDemo),
)
const SpecialtyDemo = Component.lazy('Showcase.SpecialtyDemo', () =>
  import('./specialty-demos').then(({ SpecialtyDemo }) => SpecialtyDemo),
)

const ComboboxDemos = Component.lazy('Showcase.ComboboxDemos', () =>
  import('./combobox-demos').then(({ ComboboxDemos }) => ComboboxDemos),
)
const ContextMenuDemos = Component.lazy('Showcase.ContextMenuDemos', () =>
  import('./combobox-demos').then(({ ContextMenuDemos }) => ContextMenuDemos),
)
const DateDemos = Component.lazy('Showcase.DateDemos', () =>
  import('./date-demos').then(({ DateDemos }) => DateDemos),
)
const DataTableDemos = Component.lazy('Showcase.DataTableDemos', () =>
  import('./table-demos').then(({ DataTableDemos }) => DataTableDemos),
)
const ScrollAreaDemos = Component.lazy('Showcase.ScrollAreaDemos', () =>
  import('./table-demos').then(({ ScrollAreaDemos }) => ScrollAreaDemos),
)

const InputDemos = Component.lazy('Showcase.InputDemos', () =>
  import('./input-demos').then(({ InputDemos }) => InputDemos),
)

const ChartPlaygrounds = Component.lazy('Showcase.ChartPlaygrounds', () =>
  import('./chart-playgrounds').then(({ ChartPlaygrounds }) => ChartPlaygrounds),
)

const ChartAtomDemos = Component.lazy('Showcase.ChartAtomDemos', () =>
  import('./chart-atom-demos').then(({ ChartAtomDemos }) => ChartAtomDemos),
)

const ChoroplethDemo = Component.lazy('Showcase.ChoroplethDemo', () =>
  import('./choropleth-demo').then(({ ChoroplethDemo }) => ChoroplethDemo),
)
const ColorPickerDemo = Component.lazy('Showcase.ColorPickerDemo', () =>
  import('./color-picker-demo').then(({ ColorPickerDemo }) => ColorPickerDemo),
)

const Doc = Schema.Literals([
  'color-picker',
  'choropleth',
  'button',
  'switch',
  'badge',
  'input',
  'textarea',
  'dialog',
  'tabs',
  'breadcrumb',
  'checkbox',
  'radio-group',
  'accordion',
  'banner',
  'card',
  'checkbox-group',
  'dropdown',
  'field',
  'select',
  'slider',
  'table',
  'tooltip',
  'bar',
  'candlestick',
  'composed',
  'calendar',
  'date-picker',
  'combobox',
  'context-menu',
  'sidebar',
  'scroll-area',
  'data-table',
  'funnel',
  'heatmap',
  'sankey',
  'input-copy',
  'input-group',
  'scatter',
  'code-block',
  'radar',
  'carousel-dots',
  'thinking-indicator',
  'live-line',
  'brush',
  'sunburst',
  'chat-message',
  'legend',
  'tooltip-box',
  'series-point-marker',
  'bar-skeleton',
  'thinking-steps',
  'ask-user-questions',
  'command-menu',
  'input-message',
  'gauge',
  'line',
  'area',
  'pie',
  'ring',
  'stat-flow',
  'maximize',
])
const Tab = Schema.Literals(['Preview', 'Code'])

const labels = {
  button: 'Button',
  switch: 'Switch',
  badge: 'Badge',
  input: 'Input',
  textarea: 'Textarea',
  dialog: 'Dialog',
  tabs: 'Tabs',
  breadcrumb: 'Breadcrumb',
  checkbox: 'Checkbox',
  'radio-group': 'RadioGroup',
  accordion: 'Accordion',
  banner: 'Banner',
  card: 'Card',
  'checkbox-group': 'CheckboxGroup',
  dropdown: 'Dropdown',
  field: 'Field',
  select: 'Select',
  slider: 'Slider',
  table: 'Table',
  tooltip: 'Tooltip',
  bar: 'Bar',
  candlestick: 'Candlestick',
  composed: 'Composed',
  calendar: 'Calendar',
  'date-picker': 'DatePicker',
  combobox: 'Combobox',
  'context-menu': 'ContextMenu',
  sidebar: 'Sidebar',
  'scroll-area': 'ScrollArea',
  'data-table': 'DataTable',
  funnel: 'Funnel',
  heatmap: 'Heatmap',
  sankey: 'Sankey',
  'input-copy': 'InputCopy',
  'input-group': 'InputGroup',
  scatter: 'Scatter',
  'code-block': 'CodeBlock',
  radar: 'Radar',
  'carousel-dots': 'CarouselDots',
  'thinking-indicator': 'ThinkingIndicator',
  'live-line': 'LiveLine',
  brush: 'Brush',
  sunburst: 'Sunburst',
  choropleth: 'Choropleth',
  'color-picker': 'ColorPicker',
  'chat-message': 'ChatMessage',
  legend: 'Legend',
  'tooltip-box': 'TooltipBox',
  'series-point-marker': 'SeriesPointMarker',
  'bar-skeleton': 'BarSkeleton',
  'thinking-steps': 'ThinkingSteps',
  'ask-user-questions': 'AskUserQuestions',
  'command-menu': 'CommandMenu',
  'input-message': 'InputMessage',
  gauge: 'Gauge',
  line: 'Line',
  area: 'Area',
  pie: 'Pie',
  ring: 'Ring',
  'stat-flow': 'StatFlow',
  maximize: 'Maximize',
} satisfies Record<typeof Doc.Type, string>

const snippets = {
  button: "Button(h, { variant: 'primary', children: ['Add item'] })",
  switch:
    "Switch(h, {\n  props: { id: 'notifications', label: 'Notifications', checked },\n  onEmit: Message.Changed,\n})",
  badge: "Badge(h, { variant: 'dot', color: 'green', children: ['Open'] })",
  input: "Input(h, { id: 'name', ariaLabel: 'Name', value, onUpdate: Message.Changed })",
  textarea: "Textarea(h, { id: 'note', ariaLabel: 'Note', value, onUpdate: Message.Changed })",
  dialog: "Dialog(h, { props: { open }, title: 'Edit profile', trigger: 'Open', content: form })",
  tabs: "Tabs(h, { key: 'settings', value, items: settingsTabs, onSelected: Message.Selected })",
  breadcrumb: "Breadcrumb(h, { props: { id: 'path', items, expanded }, onEmit: handleBreadcrumb })",
  checkbox: "Checkbox(h, { props: { id: 'updates', label: 'Updates', checked }, onEmit })",
  'radio-group': "RadioGroup(h, { props: { id: 'theme', name: 'theme', items, value }, onEmit })",
  accordion: "Accordion(h, { key: 'faq', value, items, onToggled: Message.Changed })",
  banner: "Banner(h, { props: { open, status: 'info' }, children, onEmit })",
  card: "Card(h, { label: 'Overview', selected, onPress: Message.Selected(), children })",
  'checkbox-group':
    "CheckboxGroup(h, { key: 'channels', id: 'channels', label: 'Channels', value, items, onChangeRequested })",
  dropdown:
    "Dropdown(h, { props: { items, open }, ariaLabel: 'Actions', trigger: 'Actions', onEmit })",
  field: 'Field(h, { props: { described: true }, view: ({ control }) => control(h.input) })',
  select: "Select(h, { props: { items, open, value }, ariaLabel: 'Color', onEmit })",
  slider: "Slider(h, { key: 'volume', label: 'Volume', value, onMoved })",
  table: 'Table(h, { children: [tableHeader, tableBody] })',
  tooltip: "Tooltip(h, { key: 'save', props: { open }, label: 'Save changes', trigger, onEmit })",
  bar: "BarChart(h, { key: 'revenue', props: { id: 'revenue', data, layers } })",
  composed: "ComposedChart(h, { key: 'orders', props: { id: 'orders', data, layers } })",
  candlestick: "CandlestickChart(h, { key: 'pricing', props: { id: 'pricing', data } })",
  calendar: 'Calendar(h, { key, today, month, value, onPicked, onRequestedMonth })',
  'date-picker':
    'DatePicker(h, { key, label, open, month, today, value, onPicked, onRequestedOpen, onRequestedMonth })',
  combobox: 'Combobox(h, { ariaLabel, props: { items, inputValue, value, open }, onEmit })',
  'context-menu': 'ContextMenu(h, { ariaLabel, props: { items, open }, trigger, onEmit })',
  sidebar: 'Sidebar(h, { props: { open }, header, children, footer, onEmit })',
  'scroll-area': "ScrollArea(h, { key: 'projects', ariaLabel: 'Projects', children, fade: true })",
  'data-table':
    'DataTable(h, { key, props: { id, rows, columns, filters, sorting, selectedIds, search }, onEmit })',
  funnel: 'FunnelChart(h, { key, props: { id, data }, onEmit })',
  heatmap: 'HeatmapChart(h, { key, props: { id, data, currentDate }, onEmit })',
  sankey: 'SankeyChart(h, { key, props: { id, data: { nodes, links } }, onEmit })',
  'input-copy': 'InputCopy(h, { props: { id, value, label }, onEmit })',
  'input-group': 'InputGroup(h, { children: [InputField(h, { id, label, value, onUpdate })] })',
  scatter: 'ScatterChart(h, { key, props: { id, ariaLabel, data, series } })',
  'code-block': "CodeBlock(h, { id, code, language: 'typescript', lineNumbers: true })",
  radar: 'RadarChart(h, { key, props: { id, ariaLabel, data, metrics, children } })',
  'carousel-dots': 'CarouselDots(h, { props: { id, count: 5, value, autoplay }, onEmit })',
  'thinking-indicator': "ThinkingIndicator(h, { key: 'busy', props: { id: 'busy' } })",
  'live-line': 'LiveLineChart(h, { key, props: { id, data, value, ariaLabel }, onEmit })',
  brush: 'ChartBrush(h, { key, props: { id, data, dataKey, selection, ariaLabel }, onEmit })',
  sunburst: 'SunburstChart(h, { key, props: { id, data, ariaLabel }, onEmit })',
  choropleth: 'ChoroplethChart(h, { key, props: { id, data, zoomEnabled }, onEmit })',
  'color-picker': 'ColorPicker(h, { key, props: { id, value, format }, onEmit })',
  'chat-message': "ChatMessage(h, { id, from: 'user', children: message, time })",
  legend: 'ChartLegend(h, { id, items, hoveredIndex, onHoverChange })',
  'tooltip-box':
    'TooltipBox(h, { id, containerId, x, y, containerWidth, containerHeight, visible, children })',
  'series-point-marker':
    'SeriesPointMarker(h, { dataKey, index, cx, cy, revealDelay, revealEpoch, enterDuration })',
  'bar-skeleton': 'BarLoadingSkeleton(h, { key, props: { id, innerWidth, innerHeight } })',
  'thinking-steps': 'ThinkingSteps(h, { key, open, label, children, onToggled })',
  'ask-user-questions': 'AskUserQuestions(h, { key, props: { id, questions }, onEmit })',
  'command-menu': 'CommandMenu(h, { props: { id, items, query }, ariaLabel, onEmit })',
  'input-message': 'InputMessage(h, { key, props: { id, value, files, queue }, onEmit })',
  gauge: "Gauge(h, { key: 'queue', props: { id: 'queue', value, totalNotches: 60 } })",
  line: "TimeSeriesChart(h, { key: 'daily', props: { ...chartProps, kind: 'line' } })",
  area: "TimeSeriesChart(h, { key: 'daily', props: { ...chartProps, kind: 'area' } })",
  pie: "PieChart(h, { key: 'budget', props: { id: 'budget', data } })",
  ring: "RingChart(h, { key: 'progress', props: { id: 'progress', data } })",
  'stat-flow': "ChartStatFlow(h, { key: 'requests', props: { label: 'Requests', value } })",
  maximize:
    "Maximize(h, {\n  props: { id: 'traffic', label: 'Traffic chart' },\n  view: (parts) => parts.root(h.div).children(\n    parts.trigger(h.button).children('Maximize'),\n    parts.content(h.dialog).children(\n      parts.close(h.button).children('Close'),\n      parts.stage(h.div).children(chart)\n    )\n  )\n})",
} satisfies Record<typeof Doc.Type, string>

const renderExample = <Msg>(
  h: Html.H<Msg>,
  doc: typeof Doc.Type,
  appearance: typeof Appearance.Type,
) => {
  switch (doc) {
    case 'button':
      return buttonDemos(h, appearance)
    case 'switch':
      return SwitchDemos(h, { props: { appearance } })
    case 'badge':
      return badgeDemos(h, appearance)
    case 'input':
    case 'textarea':
      return FieldDemos(h, { props: { kind: doc, appearance } })
    case 'dialog':
      return DialogDemos(h, { props: { appearance } })
    case 'tabs':
      return TabsDemos(h, { props: { appearance } })
    case 'breadcrumb':
      return BreadcrumbDemos(h, { props: { appearance } })
    case 'banner':
      return BannerDemos(h, { props: { appearance } })
    case 'card':
      return CardDemos(h, { props: { appearance } })
    case 'tooltip':
      return TooltipDemos(h, { props: { appearance } })
    case 'table':
      return tableDemo(h, appearance)
    case 'field':
      return fieldDemo(h, appearance)
    case 'slider':
      return SliderDemos(h, { props: { appearance } })
    case 'accordion':
    case 'checkbox-group':
      return GroupDemos(h, { props: { kind: doc, appearance } })
    case 'dropdown':
    case 'select':
      return MenuDemos(h, { props: { kind: doc, appearance } })
    case 'bar':
    case 'composed':
    case 'scatter':
    case 'candlestick':
      return CartesianDemo(h, { props: { kind: doc } })
    case 'calendar':
    case 'date-picker':
      return DateDemos(h, { props: { kind: doc, appearance } })
    case 'combobox':
      return ComboboxDemos(h, { props: { appearance } })
    case 'context-menu':
      return ContextMenuDemos(h, { props: { appearance } })
    case 'sidebar':
      return SidebarDemos(h, { props: { appearance } })
    case 'scroll-area':
      return ScrollAreaDemos(h, { props: { appearance } })
    case 'data-table':
      return DataTableDemos(h, { props: { appearance } })
    case 'funnel':
    case 'heatmap':
    case 'radar':
    case 'sankey':
      return SpecialtyDemo(h, { props: { kind: doc } })
    case 'input-copy':
    case 'input-group':
      return InputDemos(h, { props: { kind: doc, appearance } })
    case 'code-block':
      return CodeBlock(h, {
        id: 'code-block-demo',
        language: 'typescript',
        filename: 'app.ts',
        lineNumbers: true,
        showLineCount: true,
        maxHeight: 192,
        code: 'const project = { name: "Fluid", members: 3 }\nconsole.log(project.name)',
        shape: appearance.shape,
        size: appearance.size,
      })
    case 'carousel-dots':
      return CarouselDemos(h, { props: { appearance } })
    case 'thinking-indicator':
      return h.div.class('grid justify-items-start gap-5').children(
        ThinkingIndicator(h, {
          key: 'busy',
          props: { id: 'thinking-busy', size: appearance.size },
        }),
        ThinkingIndicator(h, {
          key: 'busy-text',
          props: { id: 'thinking-text', size: appearance.size, showIcon: false },
        }),
      )
    case 'live-line':
    case 'brush':
    case 'sunburst':
      return ChartPlaygrounds(h, { props: { kind: doc } })
    case 'choropleth':
      return ChoroplethDemo(h, {})
    case 'color-picker':
      return ColorPickerDemo(h, { props: { appearance } })
    case 'chat-message':
      return ChatDemos(h, { props: { appearance } })
    case 'legend':
    case 'tooltip-box':
    case 'series-point-marker':
    case 'bar-skeleton':
      return ChartAtomDemos(h, { props: { kind: doc } })
    case 'thinking-steps':
      return ReasoningDemos(h, { props: { appearance } })
    case 'ask-user-questions':
      return QuestionDemos(h, { props: { appearance } })
    case 'command-menu':
      return CommandDemos(h, { props: { appearance } })
    case 'input-message':
      return ComposerDemos(h, { props: { appearance } })
    case 'gauge':
      return GaugeDemo(h, {})
    case 'pie':
    case 'ring':
      return PolarDemo(h, { props: { kind: doc } })
    case 'checkbox':
    case 'radio-group':
      return ChoiceDemos(h, { props: { kind: doc, appearance } })
    case 'line':
    case 'area':
    case 'stat-flow':
    case 'maximize':
      return ChartDemo(h, { props: { example: doc } })
  }
}

const PageMessage = UiSchema.TaggedEnum({ Selected: { tab: Tab } })
export const Examples = Html.component({
  name: 'ShowcaseExamples',
  props: Schema.Struct({ doc: Doc, appearance: Appearance }),
  model: Schema.Struct({ tab: Tab }),
  message: PageMessage,
}).make({
  init: () => ({ tab: 'Preview' }),
  update: { Selected: ($, { tab }) => $.evolve({ tab }) },
  view: (h, { tab }) => {
    const { doc, appearance } = h.props
    return h.section.attr('aria-label', 'Examples').children(
      h.h1
        .class('mb-5 text-site-display font-bold text-foreground leading-none')
        .children(labels[doc]),
      h.div.class('border border-border px-5 py-4 sm:px-8').children(
        Tabs(h, {
          key: 'preview-mode',
          ariaLabel: 'Preview mode',
          value: tab,
          keepMounted: true,
          activateOnFocus: true,
          shape: appearance.shape,
          size: appearance.size,
          onSelected: (value) =>
            PageMessage.Selected({ tab: value === 'Code' ? 'Code' : 'Preview' }),
          items: [
            {
              value: 'Preview',
              label: 'Preview',
              panel: h.div.class('pt-6 pb-3').children(renderExample(h, doc, appearance)),
            },
            {
              value: 'Code',
              label: 'Code',
              panel: h.div.class('py-4').children(
                CodeBlock(h, {
                  id: doc + '-example-source',
                  code: snippets[doc],
                  language: 'typescript',
                  hideHeader: true,
                  label: 'Example source',
                  shape: appearance.shape,
                  size: appearance.size,
                }),
              ),
            },
          ],
        }),
      ),
    )
  },
})
