import type { View } from '@effect/ui'
import type { Html } from '@effect/ui/html'

import type { ApiRow } from './api-reference-types'

const ramkaApi: Readonly<Record<string, readonly ApiRow[]>> = {
  lightbox: [
    ['props.id', 'string', 'Required', 'Provide a stable, unique ID for this lightbox.'],
    [
      'props.items',
      'readonly LightboxItem[]',
      'Required',
      'Supply the ordered media metadata. Render the corresponding images, videos, or models in the view.',
    ],
    [
      'props.label / carouselLabel',
      'string',
      'Required',
      'Name the dialog and the carousel for assistive technology.',
    ],
    [
      'props.open / value',
      'boolean / number',
      'Uncontrolled',
      'Control whether the lightbox is open and which zero-based item is selected.',
    ],
    [
      'props.defaultOpen / defaultValue',
      'boolean / number',
      'false / 0',
      'Set the initial open state and item index in uncontrolled mode.',
    ],
    [
      'props.options',
      'LightboxOptions',
      '—',
      'Configure looping, preload, zoom, gestures, direction, and shared-element transitions.',
    ],
    [
      'props.closeLabel / previousLabel / nextLabel / zoomInLabel / zoomOutLabel / thumbnailsLabel',
      'string',
      'Built-in labels',
      'Override the accessible names of the controls and thumbnail list.',
    ],
    [
      'view',
      'Headless parts renderer',
      'Required',
      'Compose the trigger, portal, native dialog, controls, and slides. Keep the portal inside the root in the view.',
    ],
    [
      'onEmit',
      'LightboxEvent mapping',
      '—',
      'Handle open and item changes, zoom, animation completion, or failures.',
    ],
  ],
  maximize: [
    [
      'props.id',
      'string',
      'Required',
      'Provide a stable, unique ID for the chart dialog and trigger.',
    ],
    [
      'props.label',
      'string',
      'Required',
      'Name the chart dialog and derive its default button labels.',
    ],
    [
      'props.open',
      'boolean',
      'Uncontrolled',
      'Control the open state. Omit to start closed and let Maximize manage it.',
    ],
    [
      'props.openLabel / closeLabel',
      'string',
      'Maximize / Close + label',
      'Override the accessible names of the open and close buttons.',
    ],
    [
      'props.motion',
      'snapshot | live-content',
      'snapshot',
      'Choose a snapshot morph or animate the bounds of a responsive chart while it redraws in place.',
    ],
    [
      'props.viewTransition',
      'boolean | default | snappy | relaxed | spring',
      'true',
      'Enable, disable, or select a timing preset for the motion.',
    ],
    [
      'view',
      'Headless parts renderer',
      'Required',
      'Compose root, trigger, content, close, and stage. Keep one stable chart in the stage.',
    ],
    [
      'onEmit',
      'Event mapping',
      '—',
      'Handle RequestedOpen and RequestedClose for controlled use. Observe open changes, completion, or failures.',
    ],
  ],
}

export function componentApi<Msg>(h: Html.H<Msg>, slug: string) {
  const rows = ramkaApi[slug]
  return rows ? apiReferenceSection(h, apiTable(h, rows)) : false
}

export function apiReferenceSection<Msg, R>(h: Html.H<Msg>, ...content: View.Input<Msg, R>[]) {
  return h.section
    .attr('aria-label', 'API Reference')
    .class('mt-6 flex min-w-0 flex-col gap-3')
    .children(
      h.h2
        .class('text-site-title font-semibold text-foreground leading-none')
        .children('API Reference'),
      ...content,
    )
}

function apiType<Msg>(h: Html.H<Msg>, type: string) {
  const code = h.code.class('whitespace-normal [overflow-wrap:anywhere]').children(type)
  return type.length <= 100
    ? code
    : h.details.children(
        h.summary.class('w-fit cursor-pointer underline underline-offset-2').children('Show type'),
        h.div.class('pt-2').children(code),
      )
}

function apiDefault<Msg>(h: Html.H<Msg>, value: string) {
  const lines = value.split('\n')
  return lines.length === 1
    ? h.code.class('[overflow-wrap:anywhere]').children(value)
    : h.details.children(
        h.summary.class('w-fit cursor-pointer underline underline-offset-2').children('Varies'),
        h.ul
          .class('space-y-1 pt-2')
          .children(
            lines.map((line) =>
              h.li.key(line).children(h.code.class('[overflow-wrap:anywhere]').children(line)),
            ),
          ),
      )
}

export function apiTable<Msg>(h: Html.H<Msg>, rows: readonly ApiRow[]) {
  const hasDescriptions = rows.some((row) => row[3].length > 0)
  const columns = hasDescriptions
    ? ['Prop', 'Type', 'Default', 'Description']
    : ['Prop', 'Type', 'Default']
  return h.div
    .attr('role', 'region')
    .attr('aria-label', 'API props')
    .attr('tabindex', '0')
    .class('overflow-x-auto')
    .children(
      h.table.class('w-full min-w-[375px] table-fixed text-left text-site-body').children(
        h.thead.class('border-b border-border').children(
          h.tr.children(
            columns.map((column) =>
              h.th
                .key(column)
                .attr('scope', 'col')
                .class(
                  column === 'Type' && !hasDescriptions
                    ? 'w-1/2 px-2 py-3 font-semibold'
                    : 'px-2 py-3 font-semibold',
                )
                .children(column),
            ),
          ),
        ),
        h.tbody.children(
          rows.map(([name, type, initial, description]) =>
            h.tr
              .key(name)
              .class('border-b border-border/60 align-top')
              .children(
                h.th
                  .attr('scope', 'row')
                  .class('px-2 py-3 font-normal [overflow-wrap:anywhere]')
                  .children(h.code.children(name)),
                h.td.class('px-2 py-3 text-muted-foreground').children(apiType(h, type)),
                h.td.class('px-2 py-3 text-muted-foreground').children(apiDefault(h, initial)),
                hasDescriptions &&
                  h.td.class('px-2 py-3 text-muted-foreground').children(description),
              ),
          ),
        ),
      ),
    )
}
