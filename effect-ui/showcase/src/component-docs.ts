/* @license Adapted from Fluid Functionalism. MIT, copyright Micka Touillaud. See NOTICE. */
import type { Html } from 'effect/ui/html'
import type { View } from 'effect/ui'
import { LinkButton } from '@effect-ui-visuals/fluid/button'
import { Tabs } from '@effect-ui-visuals/fluid/tabs'
import { fontWeights } from '../../fluid/lib/font-weight'
import { shapeMap } from '../../fluid/lib/shape'
import { sizeMap } from '../../fluid/lib/size'
import { InstallPromptButton } from './install-prompt-button'
import type { Appearance } from './preferences'
import { pages, Routes, type MapcnItem } from './routes'

export interface DocExample {
  readonly id: string
  readonly title: string
  readonly description?: string
  readonly caption?: string
  readonly code?: string
  readonly layout?: 'full'
}

export const componentDescriptions: Readonly<Record<string, string>> = {
  accordion: 'Collapsible sections with animated expand/collapse and fluid hover in grouped mode.',
  'ask-user-questions':
    "Stepped question flow with 2–5 options, single or multi-select, inline 'other' input, optional skip, and multi-question navigation.",
  badge:
    'Compact label for status, category, or metadata. Supports solid, dot, and ghost variants with Tailwind colors.',
  banner: 'A status message: 1 colored icon, a title, an optional description and up to 3 actions.',
  breadcrumb:
    'A trail of links to the current page: one fluid hover across every crumb, icons, a Dropdown on a step, and a collapsed middle.',
  button: 'Versatile button with variants, sizes, loading state, and icon support.',
  calendar:
    'Month grid for a day or a range: one fluid hover across both months, a range band that follows the pointer, booked and unavailable days, and week numbers.',
  card: "shadcn's compositional card, dressed in Fluid Functionalism. Stacked, inline, or grid — borderless by default with fluid hover that previews where a click will land.",
  'carousel-dots': 'Dots for a carousel, static or on autoplay.',
  'chat-message':
    'A single chat transcript entry with baked-in entrance and layout motion. Right-aligned accent bubble for the user, left-aligned plain text for the assistant, with optional file attachments and a hover-revealed meta row.',
  checkbox:
    'A single checkbox: a hairline square that darkens on hover and a check that draws itself.',
  'checkbox-group': 'Checkbox group with merged backgrounds for contiguous selections.',
  'code-block': 'Code or command output with a copy button.',
  'color-picker':
    'Color picker with HEX, RGB, HSL, and OKLCH formats, alpha channel, optional swatches, and an eyedropper. Available as an inline panel or popover.',
  combobox: 'Type to filter a list. 1 pick, or chips.',
  'command-menu': '1 field over every action. Type, arrow, Enter.',
  'context-menu': 'The Dropdown, opened where you right-click.',
  'data-table':
    'A table that works like a spreadsheet. Sort, filter, select, and edit rows with the mouse or keyboard. Compose the controls you need.',
  'date-picker':
    'Outline or ghost trigger for a date, a range, or a date and a time: a calendar popover with presets, and time slot lists that show each duration.',
  dialog: '3 widths, spring in and out.',
  dropdown: '2 forms: an inline panel, or a popup on any trigger.',
  field: 'Labels, controls, help text, and errors composed into accessible form fields.',
  input: "A single-line text field in the Select trigger's hairline, with a neutral focus border.",
  'input-copy': 'Read-only input with a copy-to-clipboard button and animated check feedback.',
  'input-group': 'Input field group with fluid hover and validation.',
  'input-message':
    'Chat-style message composer with an auto-resizing textarea, flexible left/right action slots, and a built-in send button on a Surface-2 substrate.',
  lightbox:
    'Open photos, videos, and 3D models in a shared viewer with zoom and gallery navigation.',
  maximize: 'Expand a chart into a dialog and keep the same chart instance when it returns.',
  'radio-group': 'Radio button group with fluid hover and animated selection.',
  'scroll-area': 'Scroll overflowing content inside a bounded region.',
  select:
    'Animated select menu with fluid hover, bordered/borderless variants, optional leading icons, and spring-animated popover.',
  sidebar:
    'A sidebar built from composable parts. Drag its edge to resize, collapse it away, and on mobile it becomes a drawer.',
  slider:
    "One slider, two ladder steps: the default step's pip/scrubber design, and the compact step's dense design with track fill, range mode, and value display.",
  switch: 'Toggle switch with animated thumb and label.',
  table: 'Data table with row hover effects and semantic markup.',
  tabs: 'Tab navigation with smooth pill animations.',
  textarea: "A multi-line text field with the Input's hairline that grows with its content.",
  'thinking-indicator': 'Animated status indicator with morphing SVG and cycling text.',
  'thinking-steps':
    'Chain-of-thought reasoning display with collapsible steps, sequential animation, source badges, and image support.',
  tooltip:
    'Floating tooltip with spring-based animations, configurable placement, and rich content support.',
}

export const componentDocArticle = 'flex w-full min-w-0 flex-col gap-8 px-6 py-20 sm:py-28'

export const componentDocFrame = (shape: (typeof Appearance.Type)['shape']) =>
  'relative isolate min-w-0 border border-border/60 transition-[border-color] duration-150 ease-out focus-within:border-foreground/40 ' +
  shapeMap[shape].container

const docPages = (prefix: string) =>
  pages
    .filter(({ route }) => Routes.printPath(route).startsWith(prefix))
    .sort((a, b) => a.name.localeCompare(b.name))

const pagesBySection = {
  components: docPages('/components/'),
  ramka: docPages('/ramka/'),
  mapcn: pages.filter(({ route }) => route._tag === 'MapcnExample'),
}

export function componentDocHeader<Msg>(
  h: Html.H<Msg>,
  label: string,
  slug: string,
  appearance: typeof Appearance.Type,
  section: keyof typeof pagesBySection = 'components',
  description = componentDescriptions[slug],
) {
  const componentPages = pagesBySection[section]
  const current = componentPages.findIndex(
    ({ route }) => Routes.printPath(route) === '/' + section + '/' + slug,
  )
  const adjacent = [componentPages[current - 1], componentPages[current + 1]]
  const iconSize = sizeMap[appearance.size].icon
  return h.header.children(
    h.div.class('flex items-center justify-between gap-4').children(
      h.h1
        .class('text-site-display text-foreground leading-none')
        .style({ fontVariationSettings: fontWeights.bold })
        .children(label),
      h.nav
        .attr('aria-label', 'Adjacent components')
        .class('-my-2 flex shrink-0 gap-1')
        .children(
          adjacent.map((entry, index) => {
            if (!entry || current === -1) return undefined
            return LinkButton(h, {
              href: Routes.print({ ...entry.route, search: appearance }),
              ariaLabel: (index === 0 ? 'Previous: ' : 'Next: ') + entry.name,
              variant: 'ghost',
              buttonSize: appearance.size === 'compact' ? 'icon-compact' : 'icon',
              shape: appearance.shape,
              children: [],
              leadingIcon: h.svg
                .attrs({
                  width: String(iconSize),
                  height: String(iconSize),
                  viewBox: '0 0 24 24',
                  fill: 'none',
                  stroke: 'currentColor',
                  'stroke-width': '1.5',
                  'stroke-linecap': 'round',
                  'stroke-linejoin': 'round',
                  'aria-hidden': 'true',
                })
                .children(
                  h.path.attr('d', index === 0 ? 'M19 12H5m7 7-7-7 7-7' : 'M5 12h14m-7-7 7 7-7 7'),
                ),
            })
          }),
        ),
    ),
    h.p.class('mt-2 text-site-body text-muted-foreground').children(description),
  )
}

type PreviewTab = 'Preview' | 'Code'

export function componentDocTabs<Msg, R>(
  h: Html.H<Msg>,
  options: {
    readonly key: string
    readonly appearance: typeof Appearance.Type
    readonly ariaLabel?: string
    readonly active: PreviewTab
    readonly onSelected: (tab: PreviewTab) => NoInfer<Msg>
    readonly preview: View.Content<Msg, R>
    readonly code: View.Content<Msg, R>
  },
) {
  return Tabs(h, {
    key: options.key,
    ariaLabel: options.ariaLabel ?? 'Preview mode',
    value: options.active,
    keepMounted: true,
    activateOnFocus: true,
    shape: options.appearance.shape,
    size: options.appearance.size,
    className: 'mx-0 my-0 border-b border-border/60 px-3 py-3',
    onSelected: (value) => options.onSelected(value === 'Code' ? 'Code' : 'Preview'),
    items: [
      { value: 'Preview', label: 'Preview', panel: options.preview },
      { value: 'Code', label: 'Code', panel: options.code },
    ],
  })
}

export function componentDocInstall<Msg>(
  h: Html.H<Msg>,
  label: string,
  appearance: typeof Appearance.Type,
  family: 'fluid' | 'ramka' | { readonly mapcnItem: typeof MapcnItem.Type } = 'fluid',
) {
  const registry = typeof family === 'string' ? 'Fluid Effect UI' : 'Mapcn'
  const installTarget = typeof family === 'string' ? { family } : family
  return h.section.class('flex items-center justify-between gap-4').children(
    h.div
      .class('flex min-w-0 flex-col gap-2')
      .children(
        h.h2
          .class('text-site-title text-foreground leading-none')
          .style({ fontVariationSettings: fontWeights.semibold })
          .children('Installation'),
        h.p
          .class('text-site-body text-muted-foreground')
          .children('Install ' + label + ' from the ' + registry + ' registry.'),
      ),
    InstallPromptButton(h, {
      key: 'component-install',
      props: { search: appearance, componentName: label, ...installTarget, className: 'shrink-0' },
    }),
  )
}
