/* @license Derived from mapcn fd8ce8f. MIT. See ../../LICENSE. */
import type { Html } from '@effect/ui/html'

const paths = {
  clock: 'M12 8v4l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0',
  home: 'm3 10 9-7 9 7v10H3V10Zm6 10v-7h6v7',
  store:
    'M3 9h18l-2-6H5L3 9Zm1 0v12h16V9M9 21v-8h6v8M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0',
  truck:
    'M1 3h13v13H1V3Zm13 5h4l4 4v4h-8M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0Zm12 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
  person: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21v-2a8 8 0 0 1 16 0v2',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  network: 'M6 4h12v5H6V4ZM3 17h6v5H3v-5Zm12 0h6v5h-6v-5ZM12 9v4M6 17v-4h12v4',
  arrow: 'M7 17 17 7M7 7h10v10',
} satisfies Record<string, string>

export function icon<Msg>(h: Html.H<Msg>, name: keyof typeof paths, size = 16) {
  return h.svg
    .attrs({
      viewBox: '0 0 24 24',
      width: String(size),
      height: String(size),
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.5',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    })
    .class('shrink-0')
    .children(h.path.attr('d', paths[name]))
}

export function metric<Msg>(h: Html.H<Msg>, label: string, value: string) {
  return h.div
    .class('min-w-0 space-y-1')
    .children(
      h.dt.class('text-xs text-muted-foreground').children(label),
      h.dd.class('text-xl font-medium tracking-tight tabular-nums text-foreground').children(value),
    )
}
