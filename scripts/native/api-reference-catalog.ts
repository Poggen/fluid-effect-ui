import { mapcnEntries } from '../../effect-ui/mapcn/catalog'
import { mapcnComponentNames } from '../../effect-ui/mapcn/demo/examples'

type Target = readonly [module: string, name: string, highlight?: string]
type Pages = Readonly<Record<string, readonly Target[]>>

export const referencePages: Readonly<Record<'fluid' | 'charts' | 'mapcn', Pages>> = {
  mapcn: Object.fromEntries(
    mapcnEntries.map(({ id }) => {
      const targets: readonly Target[] =
        id === 'map'
          ? [
              ['.', 'Map'],
              ['.', 'MapControls'],
              ['.', 'MapMarker'],
              ['.', 'MapRoute'],
            ]
          : [['blocks/' + id, mapcnComponentNames[id]]]
      return [id, targets]
    }),
  ),
  fluid: {
    accordion: [['accordion', 'Accordion']],
    'ask-user-questions': [['ask-user-questions', 'AskUserQuestions']],
    badge: [['badge', 'Badge']],
    banner: [['banner', 'Banner']],
    breadcrumb: [['breadcrumb', 'Breadcrumb']],
    button: [['button', 'Button']],
    calendar: [
      ['calendar', 'Calendar'],
      ['calendar', 'RangeCalendar'],
    ],
    card: [
      ['card', 'Card'],
      ['card', 'CardGroup'],
    ],
    'carousel-dots': [['carousel-dots', 'CarouselDots']],
    'chat-message': [['chat-message', 'ChatMessage']],
    checkbox: [['checkbox', 'Checkbox']],
    'checkbox-group': [['checkbox-group', 'CheckboxGroup']],
    'code-block': [['code-block', 'CodeBlock']],
    'color-picker': [
      ['color-picker', 'ColorPicker'],
      ['color-picker-popover', 'ColorPickerPopover'],
    ],
    combobox: [['combobox', 'Combobox']],
    'command-menu': [
      ['command-menu', 'CommandMenu'],
      ['command-menu-dialog', 'CommandMenuDialog'],
    ],
    'context-menu': [['context-menu', 'ContextMenu']],
    'data-table': [['data-table', 'DataTable']],
    'date-picker': [
      ['date-picker', 'DatePicker'],
      ['range-date-picker', 'RangeDatePicker'],
    ],
    dialog: [['dialog', 'Dialog']],
    dropdown: [['dropdown', 'Dropdown']],
    field: [
      ['field', 'Field'],
      ['field', 'FieldLabel'],
      ['field', 'FieldError'],
      ['field', 'FieldSet'],
      ['field', 'FieldGroup'],
      ['field', 'FieldContent'],
      ['field', 'FieldLegend'],
      ['field', 'FieldTitle'],
      ['field', 'FieldDescription'],
      ['field', 'FieldSeparator'],
    ],
    input: [['input', 'Input']],
    'input-copy': [['input-copy', 'InputCopy']],
    'input-group': [
      ['input-group', 'InputGroup'],
      ['input-group', 'InputField'],
    ],
    'input-message': [
      ['input-message', 'InputMessage'],
      ['input-message', 'InputMessageWithActions'],
    ],
    'radio-group': [['radio-group', 'RadioGroup']],
    'scroll-area': [['scroll-area', 'ScrollArea']],
    select: [['select', 'Select']],
    sidebar: [
      ['sidebar', 'SidebarShell'],
      ['sidebar', 'Sidebar'],
      ['sidebar', 'SidebarTrigger'],
    ],
    slider: [['slider', 'Slider']],
    switch: [['switch', 'Switch']],
    table: [
      ['table', 'Table'],
      ['table', 'TableHeader'],
      ['table', 'TableBody'],
      ['table', 'TableRow'],
      ['table', 'TableHead'],
      ['table', 'TableCell'],
      ['table', 'TableEmpty'],
    ],
    tabs: [['tabs', 'Tabs']],
    textarea: [['textarea', 'Textarea']],
    'thinking-indicator': [['thinking-indicator', 'ThinkingIndicator']],
    'thinking-steps': [
      ['thinking-steps', 'ThinkingSteps'],
      ['thinking-steps', 'ThinkingStep'],
    ],
    tooltip: [['tooltip', 'Tooltip']],
  },
  charts: {
    area: [['time-series', 'TimeSeriesChart', 'props.kind']],
    band: [['time-series', 'TimeSeriesChart', 'props.bands']],
    bar: [['bar-composed', 'BarChart']],
    'bar-skeleton': [['bar-skeleton', 'BarLoadingSkeleton']],
    bardepth: [['bar-composed', 'BarChart', 'props.layers']],
    barsquares: [['bar-composed', 'BarChart', 'props.layers']],
    brush: [['brush', 'ChartBrush']],
    candlestick: [['candlestick', 'CandlestickChart']],
    choropleth: [['choropleth', 'ChoroplethChart']],
    composed: [['bar-composed', 'ComposedChart']],
    composition: [['bar-composed', 'ComposedChart', 'props.layers']],
    deadline: [['time-series', 'TimeSeriesChart', 'props.deadlines']],
    funnel: [['funnel', 'FunnelChart']],
    gauge: [['gauge', 'Gauge']],
    heatmap: [['heatmap', 'HeatmapChart']],
    legend: [['legend', 'ChartLegend']],
    line: [['time-series', 'TimeSeriesChart', 'props.kind']],
    'live-line': [['live-line', 'LiveLineChart']],
    markers: [['time-series', 'TimeSeriesChart', 'props.eventMarkers']],
    'particle-line': [['particle-line', 'ParticleLineChart']],
    patternarea: [['time-series', 'TimeSeriesChart', 'props.patternAreas']],
    pie: [['pie-ring', 'PieChart']],
    'profit-loss-line': [
      ['time-series', 'TimeSeriesChart', 'props.profitLossLines'],
      ['legend', 'ProfitLossLegend'],
    ],
    projection: [['time-series', 'TimeSeriesChart', 'props.projectionLines']],
    radar: [['radar', 'RadarChart']],
    'radial-chart': [['radial-chart', 'RadialChart']],
    'reference-area': [['time-series', 'TimeSeriesChart', 'props.referenceAreas']],
    ring: [['pie-ring', 'RingChart']],
    sankey: [['sankey', 'SankeyChart']],
    scatter: [['scatter', 'ScatterChart']],
    segment: [['time-series', 'SegmentTimeSeriesChart']],
    'series-point-marker': [['series-point-marker', 'SeriesPointMarker']],
    sparkline: [['sparkline', 'Sparkline']],
    'stat-flow': [['stat-flow', 'ChartStatFlow']],
    sunburst: [['sunburst', 'SunburstChart']],
    'tooltip-box': [['tooltip-box', 'TooltipBox']],
    'trend-line': [['time-series', 'TimeSeriesChart', 'props.trendLines']],
    weekends: [['time-series', 'TimeSeriesChart', 'props.weekends']],
  },
}
