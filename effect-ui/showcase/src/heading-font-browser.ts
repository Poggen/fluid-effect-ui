/* @license Adapted from Fluid Functionalism 1f716642. MIT, copyright 2026 Micka Touillaud. See ../../fluid/NOTICE. */
import { Command, UiSchema } from '@effect/ui'
import { Html, HtmlHead } from '@effect/ui/html'
import { CommandMenuDialog } from '@effect-ui-visuals/fluid/command-menu-dialog'
import { CommandMenuFooter } from '@effect-ui-visuals/fluid/command-menu'
import { Select } from '@effect-ui-visuals/fluid/select'
import { Tabs } from '@effect-ui-visuals/fluid/tabs'
import { Effect, Schema } from 'effect'
import rawCatalog from './google-font-catalog.json'
import {
  POPULAR_GOOGLE_FONTS,
  WEIGHT_NAMES,
  googleFontHref,
  googleFontPreviewHref,
  googleFontWeights,
  type GoogleFont,
} from './google-fonts'
import { FontFamily, HeadingWeight, Shape, Size } from './preferences'

const Category = Schema.Literals(['all', 's', 'a', 'h', 'm', 'other'])
const categories = [
  { value: 'all', label: 'All' },
  { value: 's', label: 'Serif' },
  { value: 'a', label: 'Sans serif' },
  { value: 'h', label: 'Handwriting' },
  { value: 'm', label: 'Mono' },
  { value: 'other', label: 'Other' },
] as const
const GoogleFontRecord = Schema.Struct({
  n: Schema.String,
  w: Schema.optionalKey(Schema.Array(Schema.Finite)),
  a: Schema.optionalKey(
    Schema.Struct({
      wght: Schema.optionalKey(Schema.Tuple([Schema.Finite, Schema.Finite])),
      opsz: Schema.optionalKey(Schema.Tuple([Schema.Finite, Schema.Finite])),
    }),
  ),
  i: Schema.optionalKey(Schema.Literal(1)),
  c: Schema.optionalKey(Schema.Literals(['s', 'a', 'd', 'h', 'm'])),
})
const catalog = Schema.decodeUnknownSync(Schema.Array(GoogleFontRecord))(rawCatalog)
const catalogByName = new Map(catalog.map((font) => [font.n, font]))
const inCategory = (font: GoogleFont, category: typeof Category.Type) =>
  category === 'all' ||
  (category === 'other' ? font.c === undefined || font.c === 'd' : font.c === category)

function matchingFonts(query: string, category: typeof Category.Type, current?: string) {
  const needle = query.trim().toLowerCase()
  if (needle === '') {
    const names = current === undefined ? POPULAR_GOOGLE_FONTS : [current, ...POPULAR_GOOGLE_FONTS]
    const popular = [...new Set(names)].flatMap((name) => {
      const font = catalogByName.get(name)
      return font && inCategory(font, category) ? [font] : []
    })
    if (category === 'all') return popular
    return [
      ...popular,
      ...catalog.filter((font) => inCategory(font, category) && !popular.includes(font)),
    ].slice(0, 50)
  }
  const prefix = []
  const inner = []
  for (const font of catalog) {
    if (!inCategory(font, category)) continue
    const name = font.n.toLowerCase()
    if (name.startsWith(needle)) prefix.push(font)
    else if (name.includes(needle)) inner.push(font)
  }
  return [...prefix, ...inner].slice(0, 50)
}

const Message = UiSchema.TaggedEnum({
  Queried: { query: Schema.String },
  Categorized: { category: Category },
  StylesReady: { href: Schema.NullOr(Schema.String) },
  Picked: { family: FontFamily },
  Dismissed: {},
  Settled: { open: Schema.Boolean },
})
const Events = UiSchema.TaggedEnum({
  Picked: { family: FontFamily, italic: Schema.optionalKey(Schema.Literal('italic')) },
  Dismissed: {},
  SettledClosed: {},
})
const PreviewStyles = Command.make(
  'Showcase.FontPicker.PreviewStyles',
  { args: { href: Schema.NullOr(Schema.String), delay: Schema.Number }, mode: 'switch' },
  ({ href, delay }) => Effect.sleep(delay).pipe(Effect.as(Message.StylesReady({ href }))),
)
const fontPreview = (fonts: readonly GoogleFont[]) =>
  fonts.length > 0 ? googleFontPreviewHref(fonts) : null

export const HeadingFontBrowser = Html.component({
  name: 'Showcase.HeadingFontBrowser',
  props: Schema.Struct({
    open: Schema.Boolean,
    shape: Shape,
    size: Size,
    current: Schema.optionalKey(FontFamily),
  }),
  model: Schema.Struct({
    query: Schema.String,
    category: Category,
    preview: Schema.NullOr(Schema.String),
  }),
  message: Message,
  events: Events,
  restore: false,
}).make({
  init: ({ props }) => ({
    query: '',
    category: 'all' as const,
    preview: fontPreview(matchingFonts('', 'all', props.current)),
  }),
  update: {
    Queried: ($, { query }) =>
      $.evolve({ query }).run(
        PreviewStyles.make({
          href: fontPreview(matchingFonts(query, $.model.category, $.props.current)),
          delay: query.trim() === '' ? 0 : 200,
        }),
      ),
    Categorized: ($, { category }) =>
      $.evolve({ category }).run(
        PreviewStyles.make({
          href: fontPreview(matchingFonts($.model.query, category, $.props.current)),
          delay: 0,
        }),
      ),
    StylesReady: ($, { href }) => $.evolve({ preview: href }),
    Picked: ($, { family }) => {
      const font = catalogByName.get(family)
      return font === undefined
        ? $.model
        : $.emit(
            Events.Picked({
              family,
              ...(font.i === 1 ? { italic: 'italic' as const } : {}),
            }),
          )
    },
    Dismissed: ($) => $.emit(Events.Dismissed()),
    Settled: ($, { open }) => (open ? $.model : $.emit(Events.SettledClosed())),
  },
  head: ({ model }) =>
    model.preview === null
      ? []
      : [HtmlHead.link({ rel: 'stylesheet', href: model.preview, key: 'font-previews' })],
  view: (h, { query, category }) => {
    const fonts = matchingFonts(query, category, h.props.current)
    return CommandMenuDialog(h, {
      key: 'font-dialog',
      title: 'Google Fonts',
      description: "Pick a family for the site's headings.",
      shortcut: null,
      props: { open: h.props.open },
      onEmit: {
        RequestedOpen: () => undefined,
        RequestedClose: () => Message.Dismissed(),
        Settled: ({ open }) => Message.Settled({ open }),
      },
      menu: {
        key: 'catalog',
        ariaLabel: 'Search Google Fonts',
        props: {
          id: 'heading-font-catalog',
          items: fonts.map(({ n }) => ({ value: n, label: n })),
          query,
        },
        shape: h.props.shape,
        size: h.props.size,
        filter: () => true,
        placeholder: `Search ${catalog.length.toLocaleString('en-US')} Google Fonts…`,
        emptyText: 'No family matches.',
        header: Tabs(h, {
          key: 'font-categories',
          ariaLabel: 'Font category',
          value: category,
          onSelected: (value) =>
            Message.Categorized({ category: Schema.decodeUnknownSync(Category)(value) }),
          items: categories,
          shape: h.props.shape,
          size: 'compact',
          className: 'm-0 px-3 pb-2',
        }),
        footer: CommandMenuFooter(h, { size: h.props.size, inDialog: true }),
        renderItemLabel: (item) =>
          h.span
            .class('min-w-0 flex-1 truncate py-1 -my-1')
            .style({
              fontFamily: `"${item.label}", var(--font-sans)`,
              fontStyle: catalogByName.get(item.value)?.i === 1 ? 'italic' : 'normal',
            })
            .children(item.label),
        onEmit: (event) => {
          if (event._tag === 'RequestedInputValue')
            return Message.Queried({ query: event.inputValue })
          return event._tag === 'Picked' && typeof event.value === 'string'
            ? Message.Picked({ family: event.value })
            : undefined
        },
      },
    })
  },
})

export const HeadingFontResources = Html.component({
  name: 'Showcase.HeadingFontResources',
  props: Schema.Struct({ family: FontFamily }),
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  head: ({ props }) => {
    const font = catalogByName.get(props.family)
    return font === undefined
      ? []
      : [
          HtmlHead.link({
            rel: 'stylesheet',
            href: googleFontHref(font),
            key: 'selected-heading-font',
          }),
        ]
  },
  view: (h) => h.span.attr('hidden', '').children(),
})

const WeightEvents = UiSchema.TaggedEnum({
  OpenChanged: { open: Schema.Boolean },
  Picked: { weight: HeadingWeight },
})
export const HeadingWeightMenu = Html.component({
  name: 'Showcase.HeadingWeightMenu',
  props: Schema.Struct({
    family: FontFamily,
    weight: HeadingWeight,
    open: Schema.Boolean,
    shape: Shape,
    size: Size,
  }),
  model: Schema.Void,
  message: WeightEvents,
  events: WeightEvents,
}).make({
  init: () => undefined,
  update: ($, message) => $.emit(message),
  view: (h) => {
    const { family, weight, open, shape, size } = h.props
    const font = catalogByName.get(family)
    if (font === undefined) return h.span.attr('hidden', '').children()
    const items = [
      { value: 'auto', label: 'Auto' },
      ...googleFontWeights(font).map((value) => ({
        value: String(value),
        label: WEIGHT_NAMES[value] ?? String(value),
      })),
    ]
    return Select(h, {
      key: 'weight',
      ariaLabel: 'Heading weight',
      variant: 'borderless',
      size,
      shape,
      triggerClassName: 'min-w-0',
      props: {
        open,
        items,
        value: items.some(({ value }) => value === weight) ? weight : 'auto',
        align: 'end',
      },
      onEmit: {
        RequestedOpen: () => WeightEvents.OpenChanged({ open: true }),
        RequestedClose: () => WeightEvents.OpenChanged({ open: false }),
        Settled: () => undefined,
        Picked: ({ value }) =>
          Schema.is(HeadingWeight)(value) ? WeightEvents.Picked({ weight: value }) : undefined,
      },
    })
  },
})
