import { Component, Mount, Router, UiSchema } from '@effect/ui'
import type { View } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { componentDescriptions, componentDocHeader, componentDocInstall } from './component-docs'
import { CodeBlock } from '@effect-ui-visuals/fluid/code-block'
import type { InputCopyWrite } from '@effect-ui-visuals/fluid/input-copy'
import { Tabs } from '@effect-ui-visuals/fluid/tabs'
import { Switch } from '@effect-ui-visuals/fluid/switch'
import { Schema } from 'effect'
import type { Scope } from 'effect'
import { CarouselDemos } from './carousel-demos'
import { BannerDemos, CardDemos, tableDemo } from './composition-demos'
import { GroupDemos, SliderDemos } from './control-demos'
import { buttonDemos, SwitchDemos } from './demos'
import { badgeDemos, ChoiceDemos, FieldDemos } from './form-demos'
import { BreadcrumbDemos, TabsDemos } from './overlay-demos'
import { ChatDemos, ChatVariant } from './transcript-demos'
import { ReasoningDemos } from './thinking-steps-demos'
import { QuestionDemos, QuestionVariant } from './question-demos'
import { ComposerDemos, ComposerVariant } from './composer-demos'
import { codeDemos } from './code-demos'
import { Appearance } from './preferences'
import { FieldCompositionDemos } from './field-specimens'
import { overlaySpecimen } from './overlay-specimens'
import { thinkingIndicatorDemos } from './thinking-indicator-demos'
import { ObservePreview, PreviewMeasurement, inspectionReadout } from './preview-inspector'
import { Doc, componentExamples, labels, snippets } from './example-catalog'
import { componentApi } from './component-api'

const LineDemo = Component.lazy('Showcase.LineDemo', () =>
  import('./line-demo').then(({ LineDemo }) => LineDemo),
)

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
const DateDemos = Component.lazy('Showcase.DateDemos', () =>
  import('./date-demos').then(({ DateDemos }) => DateDemos),
)
const DataTableDemos = Component.lazy('Showcase.DataTableDemos', () =>
  import('./table-demos').then(({ DataTableDemos }) => DataTableDemos),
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
const ChartUtilitiesDemo = Component.lazy('Showcase.ChartUtilitiesDemo', () =>
  import('./chart-utilities-demo').then(({ ChartUtilitiesDemo }) => ChartUtilitiesDemo),
)
const ChartDeltaDemo = Component.lazy('Showcase.ChartDeltaDemo', () =>
  import('./chart-delta-demo').then(({ ChartDeltaDemo }) => ChartDeltaDemo),
)
const ParticleLineDemo = Component.lazy('Showcase.ParticleLineDemo', () =>
  import('./particle-line-demo').then(({ ParticleLineDemo }) => ParticleLineDemo),
)
const RadialDemo = Component.lazy('Showcase.RadialDemo', () =>
  import('./radial-demo').then(({ RadialDemo }) => RadialDemo),
)
const ChartGuidesDemo = Component.lazy('Showcase.ChartGuidesDemo', () =>
  import('./chart-guides-demo').then(({ ChartGuidesDemo }) => ChartGuidesDemo),
)
const ColorPickerDemo = Component.lazy('Showcase.ColorPickerDemo', () =>
  import('./color-picker-demo').then(({ ColorPickerDemo }) => ColorPickerDemo),
)

const ColorPickerExtraDemo = Component.lazy('Showcase.ColorPickerExtraDemo', () =>
  import('./color-picker-extra-demos').then(({ ColorPickerExtraDemo }) => ColorPickerExtraDemo),
)

export function preloadExample(slug: string) {
  switch (slug) {
    case 'color-picker':
      return Promise.all([ColorPickerDemo.preload(), ColorPickerExtraDemo.preload()])
    case 'combobox':
      return ComboboxDemos.preload()
    case 'data-table':
      return DataTableDemos.preload()
    case 'calendar':
    case 'date-picker':
      return DateDemos.preload()
    case 'input-copy':
    case 'input-group':
      return InputDemos.preload()
    case 'line':
      return LineDemo.preload()
    case 'area':
    case 'stat-flow':
    case 'maximize':
      return ChartDemo.preload()
    case 'gauge':
      return GaugeDemo.preload()
    case 'pie':
    case 'ring':
      return PolarDemo.preload()
    case 'bar':
    case 'composed':
    case 'scatter':
    case 'candlestick':
      return CartesianDemo.preload()
    case 'funnel':
    case 'heatmap':
    case 'radar':
    case 'sankey':
      return SpecialtyDemo.preload()
    case 'live-line':
    case 'brush':
    case 'sunburst':
      return ChartPlaygrounds.preload()
    case 'legend':
    case 'tooltip-box':
    case 'series-point-marker':
    case 'bar-skeleton':
      return ChartAtomDemos.preload()
    case 'patternarea':
    case 'bardepth':
    case 'barsquares':
    case 'reference-area':
    case 'projection':
    case 'segment':
    case 'markers':
    case 'composition':
      return ChartUtilitiesDemo.preload()
    case 'profit-loss-line':
    case 'sparkline':
      return ChartDeltaDemo.preload()
    case 'particle-line':
      return ParticleLineDemo.preload()
    case 'radial-chart':
      return RadialDemo.preload()
    case 'band':
    case 'weekends':
    case 'deadline':
    case 'trend-line':
      return ChartGuidesDemo.preload()
    case 'choropleth':
      return ChoroplethDemo.preload()
    default:
      return undefined
  }
}

const renderExample = <Msg>(
  h: Html.H<Msg>,
  doc: typeof Doc.Type,
  appearance: typeof Appearance.Type,
  variant: string,
): View.Content<Msg, InputCopyWrite | Scope.Scope | Router.Router> => {
  const props = { appearance, variant }
  switch (doc) {
    case 'button':
      return buttonDemos(h, appearance, variant)
    case 'switch':
      return SwitchDemos(h, { props })
    case 'badge':
      return badgeDemos(h, appearance, variant)
    case 'input':
    case 'textarea':
      return FieldDemos(h, { props: { kind: doc, ...props } })
    case 'dialog':
    case 'tooltip':
    case 'dropdown':
    case 'select':
    case 'context-menu':
    case 'sidebar':
    case 'scroll-area':
    case 'command-menu':
      return overlaySpecimen(h, doc, variant, appearance)
    case 'tabs':
      return TabsDemos(h, { props })
    case 'breadcrumb':
      return BreadcrumbDemos(h, { props })
    case 'banner':
      return BannerDemos(h, { props })
    case 'card':
      return CardDemos(h, { props })
    case 'table':
      return tableDemo(h, appearance, variant)
    case 'field':
      return FieldCompositionDemos(h, { props })
    case 'slider':
      return SliderDemos(h, { props })
    case 'accordion':
    case 'checkbox-group':
      return GroupDemos(h, { props: { kind: doc, ...props } })
    case 'bar':
    case 'composed':
    case 'scatter':
    case 'candlestick':
      return CartesianDemo(h, { props: { kind: doc, variant } })
    case 'calendar':
    case 'date-picker':
      return DateDemos(h, { props: { kind: doc, ...props } })
    case 'combobox':
      return ComboboxDemos(h, { props })
    case 'data-table':
      return DataTableDemos(h, { props })
    case 'funnel':
    case 'heatmap':
    case 'radar':
    case 'sankey':
      return SpecialtyDemo(h, { props: { kind: doc, variant } })
    case 'input-copy':
    case 'input-group':
      return InputDemos(h, { props: { kind: doc, ...props } })
    case 'code-block':
      return codeDemos(
        h,
        appearance,
        variant === 'highlighted' || variant === 'output' ? variant : 'basic',
      )
    case 'carousel-dots':
      return CarouselDemos(h, { props })
    case 'thinking-indicator':
      return thinkingIndicatorDemos(h, appearance)
    case 'live-line':
    case 'brush':
    case 'sunburst':
      return ChartPlaygrounds(h, { props: { kind: doc } })
    case 'patternarea':
    case 'bardepth':
    case 'barsquares':
    case 'reference-area':
    case 'projection':
    case 'segment':
    case 'markers':
    case 'composition':
      return ChartUtilitiesDemo(h, { props: { kind: doc } })
    case 'profit-loss-line':
    case 'sparkline':
      return ChartDeltaDemo(h, { props: { kind: doc, variant } })
    case 'particle-line':
      return ParticleLineDemo(h, { props: { variant } })
    case 'radial-chart':
      return RadialDemo(h, { props: { variant } })
    case 'band':
    case 'weekends':
    case 'deadline':
    case 'trend-line':
      return ChartGuidesDemo(h, { props: { id: doc + '-' + variant, kind: doc, variant } })
    case 'choropleth':
      return ChoroplethDemo(h, {})
    case 'color-picker':
      return variant === 'popover' || variant === 'with-swatches' || variant === 'removable-trigger'
        ? ColorPickerExtraDemo(h, { props: { appearance, variant } })
        : ColorPickerDemo(h, { props })
    case 'chat-message':
      return ChatDemos(h, {
        props: { appearance, variant: Schema.is(ChatVariant)(variant) ? variant : 'conversation' },
      })
    case 'legend':
    case 'tooltip-box':
    case 'series-point-marker':
    case 'bar-skeleton':
      return ChartAtomDemos(h, { props: { kind: doc } })
    case 'thinking-steps':
      return ReasoningDemos(h, {
        props: { appearance, variant: variant === 'images' ? 'images' : 'basic' },
      })
    case 'ask-user-questions':
      return QuestionDemos(h, {
        props: { appearance, variant: Schema.is(QuestionVariant)(variant) ? variant : 'multiple' },
      })
    case 'input-message':
      return ComposerDemos(h, {
        props: { appearance, variant: Schema.is(ComposerVariant)(variant) ? variant : 'basic' },
      })
    case 'gauge':
      return GaugeDemo(h, {})
    case 'pie':
    case 'ring':
      return PolarDemo(h, { props: { kind: doc } })
    case 'checkbox':
    case 'radio-group':
      return ChoiceDemos(h, { props: { kind: doc, ...props } })
    case 'line':
      return LineDemo(h, {
        props: {
          variant:
            variant === 'loading' || variant === 'sweep-loading' || variant === 'placeholder'
              ? variant
              : 'overview',
        },
      })
    case 'area':
    case 'stat-flow':
    case 'maximize':
      return ChartDemo(h, { props: { example: doc, variant } })
  }
}

const playgroundStage: Partial<Record<typeof Doc.Type, string>> = {
  accordion: 'h-[420px] items-start px-4 pt-10',
  banner: 'min-h-[340px] items-center px-4 py-5',
  calendar: 'min-h-[420px] items-start',
  card: 'min-h-[600px] items-center p-4',
  'command-menu': 'min-h-[480px] items-start px-4 py-12 sm:px-8',
  combobox: 'min-h-[360px] items-start px-4 pt-[72px] pb-12 sm:px-8',
  'date-picker': 'min-h-[480px] items-start',
  dropdown: 'min-h-[360px] items-start px-4 py-12 sm:px-8',
}

const calendarStage: Readonly<Record<string, string>> = {
  single: 'min-h-[360px]',
  range: 'min-h-[360px]',
  'booked-and-unavailable': 'min-h-[360px]',
  'week-numbers': 'min-h-[360px]',
  'cell-size': 'min-h-[420px]',
}

const Tab = Schema.Literals(['Preview', 'Code'])
const Measurement = Schema.NullOr(PreviewMeasurement)
const PageMessage = UiSchema.TaggedEnum({
  Selected: { id: Schema.String, tab: Tab },
  InspectChanged: { id: Schema.String, checked: Schema.Boolean },
  Measured: { id: Schema.String, measurement: Measurement },
})
export const Examples = Html.component({
  name: 'ShowcaseExamples',
  props: Schema.Struct({ doc: Doc, appearance: Appearance }),
  slots: ['playgroundPreview', 'playgroundControls', 'playgroundSource', 'desktopPreferences'],
  model: Schema.Struct({
    tabs: Schema.Record(Schema.String, Tab),
    inspections: Schema.Record(Schema.String, Schema.Boolean),
    measurements: Schema.Record(Schema.String, Measurement),
  }),
  message: PageMessage,
}).make({
  init: () => ({ tabs: {}, inspections: {}, measurements: {} }),
  update: {
    Selected: ($, { id, tab }) =>
      $.evolve({
        tabs: { ...$.model.tabs, [id]: tab },
        measurements: { ...$.model.measurements, [id]: null },
      }),
    InspectChanged: ($, { id, checked }) =>
      $.evolve({
        inspections: { ...$.model.inspections, [id]: checked },
        measurements: { ...$.model.measurements, [id]: null },
      }),
    Measured: ($, { id, measurement }) =>
      $.evolve({
        measurements: { ...$.model.measurements, [id]: measurement },
      }),
  },
  view: (h, { tabs, inspections, measurements }) => {
    const { doc, appearance } = h.props
    const isComponent = componentDescriptions[doc] !== undefined
    const isChart = !isComponent && doc !== 'maximize'
    const hasPlaygroundRail =
      doc === 'button' ||
      doc === 'breadcrumb' ||
      doc === 'calendar' ||
      doc === 'date-picker' ||
      doc === 'dropdown' ||
      doc === 'combobox' ||
      doc === 'accordion' ||
      doc === 'banner' ||
      doc === 'card' ||
      doc === 'command-menu' ||
      doc === 'data-table' ||
      doc === 'sidebar'
    const examples = componentExamples[doc] ?? [{ id: 'overview', title: 'Examples' }]
    const intro = [
      isComponent
        ? componentDocHeader(h, labels[doc], doc, appearance)
        : h.h1
            .class('text-site-display font-bold text-foreground leading-none')
            .children(labels[doc]),
      isComponent && componentDocInstall(h, labels[doc], appearance),
    ]
    const frames = examples.map((example, index) => {
      const { id } = example
      const active = tabs[id] ?? 'Preview'
      const hasPlayground = hasPlaygroundRail && id === 'playground'
      const canInspect = isComponent && active === 'Preview' && example.layout !== 'full'
      const inspecting = canInspect && inspections[id] === true
      return h.section
        .key(example.id)
        .attr('aria-labelledby', 'specimen-' + doc + '-' + example.id)
        .class(isComponent ? 'mt-6 flex min-w-0 flex-col gap-4' : 'flex min-w-0 flex-col gap-3')
        .children(
          h.h2
            .id('specimen-' + doc + '-' + example.id)
            .class('-mb-2 text-site-title font-semibold text-foreground leading-none')
            .children(example.title),
          example.description &&
            h.p.class('text-site-body text-muted-foreground').children(example.description),
          h.div
            .class(
              'relative min-w-0 border border-border/60 focus-within:border-foreground/40 ' +
                (appearance.shape === 'sharp' ? 'rounded-[1px]' : 'rounded-xl'),
            )
            .children(
              Tabs(h, {
                key: 'preview-' + example.id,
                ariaLabel: index === 0 ? 'Preview mode' : example.title + ' preview mode',
                value: active,
                keepMounted: true,
                activateOnFocus: true,
                shape: appearance.shape,
                size: appearance.size,
                className: 'mx-0 my-0 border-b border-border/60 px-3 py-3',
                onSelected: (value) =>
                  PageMessage.Selected({
                    id: example.id,
                    tab: value === 'Code' ? 'Code' : 'Preview',
                  }),
                items: [
                  {
                    value: 'Preview',
                    label: 'Preview',
                    panel: h.div
                      .attr('data-keyboard-scope', '')
                      .class(
                        example.layout === 'full' || isChart
                          ? 'relative min-w-0'
                          : hasPlayground
                            ? 'relative flex min-w-0 justify-center ' +
                              (playgroundStage[doc] ?? 'min-h-[280px] items-center px-4')
                            : 'relative flex min-w-0 items-center justify-center px-4 py-12 sm:px-8 ' +
                              ((doc === 'calendar' ? calendarStage[id] : undefined) ??
                                'min-h-[120px]'),
                      )
                      .children(
                        hasPlayground
                          ? h.slots.playgroundPreview
                          : renderExample(h, doc, appearance, id),
                        inspecting &&
                          h.div
                            .attr('aria-hidden', 'true')
                            .class('absolute inset-0 z-10 cursor-crosshair')
                            .onMount(
                              ObservePreview({}).pipe(
                                Mount.map((measurement) =>
                                  PageMessage.Measured({ id, measurement }),
                                ),
                              ),
                            ),
                        inspecting && inspectionReadout(h, measurements[id] ?? null),
                      ),
                  },
                  {
                    value: 'Code',
                    label: 'Code',
                    panel: h.div.class('min-w-0').children(
                      (hasPlayground ? h.slots.playgroundSource : undefined) ??
                        CodeBlock(h, {
                          id: doc + '-' + example.id + '-example-source',
                          code: example.code ?? snippets[doc],
                          language: 'typescript',
                          hideHeader: true,
                          label: example.code === undefined ? 'Component usage' : 'Example source',
                          shape: appearance.shape,
                          size: appearance.size,
                        }),
                    ),
                  },
                ],
              }),
              canInspect &&
                h.div
                  .class(
                    'absolute right-3 top-0 z-20 flex items-center ' +
                      (appearance.size === 'compact' ? 'h-[52px]' : 'h-[60px]'),
                  )
                  .children(
                    Switch(h, {
                      key: 'inspect-' + id,
                      props: {
                        id: doc + '-' + id + '-inspect',
                        label: 'Inspect',
                        checked: inspecting,
                        size: appearance.size,
                        className: 'h-8 px-2 rounded-md',
                        shape: appearance.shape,
                      },
                      onEmit: ({ checked }) => PageMessage.InspectChanged({ id, checked }),
                    }),
                  ),
            ),
        )
    })
    const api = componentApi(h, doc)
    if (hasPlaygroundRail) {
      const column = 'mx-auto flex w-full min-w-0 max-w-[680px] flex-col gap-8 px-6 xl:col-start-1'
      return h.article
        .class(
          'grid w-full min-w-0 grid-cols-1 xl:grid-cols-[minmax(0,1fr)_272px] xl:grid-rows-[auto_auto_1fr]',
        )
        .children(
          h.div.class(column + ' pt-20 sm:pt-28 xl:row-start-1').children(intro),
          h.div.class(column + ' mt-8 xl:row-start-2').children(frames[0]),
          h.aside
            .attr('aria-label', 'Customize ' + labels[doc])
            .class(
              'mx-auto flex w-full min-w-0 max-w-[680px] flex-col gap-8 px-6 pt-5 xl:sticky xl:top-4 xl:col-start-2 xl:row-span-3 xl:row-start-1 xl:mx-0 xl:mt-4 xl:max-h-[calc(100svh-2rem)] xl:w-[calc(100%-16px)] xl:overflow-y-auto xl:self-start xl:px-0 xl:pt-0',
            )
            .children(
              h.div.class('hidden xl:block').children(h.slots.desktopPreferences),
              h.slots.playgroundControls,
            ),
          h.div
            .class(column + ' mt-8 pb-20 sm:pb-28 xl:row-start-3')
            .children(frames.slice(1), api),
        )
    }
    return h.article
      .class(
        'flex w-full min-w-0 flex-col gap-8 px-6 py-20 sm:py-28' +
          (isChart ? ' xl:pl-10 xl:pr-12' : ''),
      )
      .children(intro, frames, api)
  },
})
