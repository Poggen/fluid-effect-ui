/* @license Adapted from Fluid Functionalism. MIT, copyright Micka Touillaud. See NOTICE. */
import type { Html } from '@effect/ui/html'
import { LinkButton } from '@effect-ui-visuals/fluid/button'
import { InstallPromptButton } from './install-prompt-button'
import type { Appearance } from './preferences'
import { pages, Routes } from './routes'

export interface DocExample {
  readonly id: string
  readonly title: string
  readonly description?: string
  readonly code?: string
  readonly layout?: 'full'
}

export const componentDescriptions: Readonly<Record<string, string>> = {
  accordion: 'Expandable sections for grouping related content.',
  'ask-user-questions': 'Ask the user for structured choices and free-text answers.',
  badge: 'Compact labels for statuses, categories, and counts.',
  banner: 'Inline messages for information, success, warnings, and errors.',
  breadcrumb: 'Show the path to the current page and let users navigate back through it.',
  button: 'Buttons with variants, sizes, loading states, and icons.',
  calendar:
    'Pick a day or a range with a shared hover highlight, booked and unavailable days, and optional week numbers.',
  card: 'Compose cards in a stack, inline list, or grid. Items can share a fluid hover highlight that previews where a click will land.',
  'carousel-dots': 'Show position and navigate among carousel slides.',
  'chat-message': 'Render messages and attachments in a conversation.',
  checkbox: 'A hairline square that darkens on hover. The check draws itself when selected.',
  'checkbox-group': 'Choose several options. Adjacent selections share one background.',
  'code-block': 'Display and copy syntax-highlighted source code.',
  'color-picker':
    'Choose and edit a color with a saturation plane, hue, alpha, and channel inputs.',
  combobox: 'Filter a list and pick one or more options.',
  'command-menu': 'Find actions or navigate using a searchable command list.',
  'context-menu': 'Offer actions in the context of a selected item.',
  'data-table':
    'A table that works like a spreadsheet. Sort, filter, select, and edit rows with the mouse or keyboard. Compose the controls you need.',
  'date-picker':
    'Pick a date, a range, or a date and time. Use the calendar and presets for dates and the time lists for start, end, and duration.',
  dialog: 'Ask for a decision or collect information in a modal.',
  dropdown: 'Open a menu of actions from a trigger.',
  field: 'Pair a control with its label, help, and validation message.',
  input: 'Enter text with support for labels and validation.',
  'input-copy': 'Display a value with a copy action.',
  'input-group': 'Combine inputs and actions in one control.',
  'input-message': 'Compose and send chat messages.',
  'radio-group': 'Select one option from a set.',
  'scroll-area': 'Scroll overflowing content inside a bounded region.',
  select: 'Choose a value from a list of options.',
  sidebar:
    'Build a sidebar from composable parts. Resize it at the edge, collapse it, or open it as a drawer on mobile.',
  slider: 'Choose a value or a range by dragging a thumb.',
  switch: 'Toggle a setting on or off.',
  table: 'Lay out data in rows and columns.',
  tabs: 'Switch among related views.',
  textarea: 'Enter and edit multiline text.',
  'thinking-indicator': 'Show that a response is being prepared.',
  'thinking-steps': 'Show reasoning or progress in an expandable section.',
  tooltip: 'Show brief context next to a focused or hovered control.',
}

const componentPages = pages
  .filter(({ route }) => Routes.printPath(route).startsWith('/components/'))
  .sort((a, b) => a.name.localeCompare(b.name))

export function componentDocHeader<Msg>(
  h: Html.H<Msg>,
  label: string,
  slug: string,
  appearance: typeof Appearance.Type,
) {
  const current = componentPages.findIndex(
    ({ route }) => Routes.printPath(route) === '/components/' + slug,
  )
  const adjacent = [componentPages[current - 1], componentPages[current + 1]]
  return h.header.children(
    h.div.class('flex items-center justify-between gap-4').children(
      h.h1.class('text-site-display font-bold text-foreground leading-none').children(label),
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
              children: [index === 0 ? '←' : '→'],
            })
          }),
        ),
    ),
    h.p.class('mt-2 text-site-body text-muted-foreground').children(componentDescriptions[slug]),
  )
}

export function componentDocInstall<Msg>(
  h: Html.H<Msg>,
  label: string,
  appearance: typeof Appearance.Type,
) {
  return h.section.class('flex items-center justify-between gap-4').children(
    h.div
      .class('flex min-w-0 flex-col gap-2')
      .children(
        h.h2
          .class('text-site-title font-semibold text-foreground leading-none')
          .children('Installation'),
        h.p
          .class('text-site-body text-muted-foreground')
          .children('Install ' + label + ' from the Fluid Effect UI registry.'),
      ),
    InstallPromptButton(h, {
      key: 'component-install',
      props: { search: appearance, componentName: label, className: 'shrink-0' },
    }),
  )
}
