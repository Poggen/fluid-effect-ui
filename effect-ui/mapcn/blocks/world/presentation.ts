/* @license Derived from mapcn. MIT. See ../../LICENSE. */
import type { Html } from '@effect/ui/html'
import { Card, CardContent, CardHeader, CardTitle } from '@effect-ui-visuals/fluid/card'
import { deviceCategoryData, usersPerDay, type BreakdownRow } from './analytics-data.js'

/** Natural Earth v5.1.2: stable public country boundaries, not visitor telemetry. */
export const WORLD_GEOJSON =
  'https://cdn.jsdelivr.net/gh/nvkelso/natural-earth-vector@v5.1.2/geojson/ne_110m_admin_0_countries.geojson'

export const number = (value: number) => value.toLocaleString('en-US')

export function Attribution<Msg>(h: Html.H<Msg>) {
  return h.p
    .class('px-4 py-2 text-[10px] text-muted-foreground')
    .children(
      'Sample data · ',
      h.a
        .attrs({ href: 'https://www.naturalearthdata.com/', target: '_blank', rel: 'noreferrer' })
        .class('underline underline-offset-2')
        .children('Natural Earth'),
      ' country boundaries',
    )
}

export function OverviewCard<Msg>(h: Html.H<Msg>) {
  const points = usersPerDay.map(
    (point, index) =>
      `${(index / (usersPerDay.length - 1)) * 200},${52 - (point.users / 1100) * 48}`,
  )
  let offset = 0
  return Card(h, {
    size: 'compact',
    className:
      'absolute left-4 top-4 z-10 w-60 border border-border/50 bg-card/95 backdrop-blur-sm',
    children: (context) => [
      CardHeader(h, {
        ...context,
        children: [
          h.p
            .class('text-[10px] uppercase tracking-wider text-muted-foreground')
            .children('Users in last 30 days'),
          h.p.class('text-3xl font-semibold leading-none tabular-nums').children('17,234'),
        ],
      }),
      CardContent(h, {
        ...context,
        children: [
          h.svg
            .attrs({
              viewBox: '0 0 200 56',
              role: 'img',
              'aria-label': 'Daily users over 30 days, from 420 to 868',
            })
            .class('h-14 w-full overflow-visible text-[color:var(--chart-2,#8b5cf6)]')
            .children(
              h.polygon.attrs({
                points: `0,56 ${points.join(' ')} 200,56`,
                fill: 'currentColor',
                opacity: '0.14',
              }),
              h.polyline.attrs({
                points: points.join(' '),
                fill: 'none',
                stroke: 'currentColor',
                'stroke-width': '1.5',
                'stroke-linecap': 'round',
                'stroke-linejoin': 'round',
              }),
            ),
          h.p
            .class('mt-2 text-xs')
            .children(
              h.span.class('font-medium').children('↗ +12.5%'),
              h.span.class('text-muted-foreground').children(' vs previous 30 days'),
            ),
          h.div.class('mt-4 border-t border-border/60 pt-4 max-md:hidden').children(
            h.p
              .class('text-[10px] uppercase tracking-wider text-muted-foreground')
              .children('Device category in last 30 days'),
            h.svg
              .attrs({
                viewBox: '0 0 120 120',
                role: 'img',
                'aria-label': 'Desktop 73.3%, mobile 25%, tablet 1.7%',
              })
              .class('mx-auto my-2 size-28 -rotate-90')
              .children(
                deviceCategoryData.map((device) => {
                  const start = offset
                  offset += device.value
                  return h.circle.key(device.name).attrs({
                    cx: '60',
                    cy: '60',
                    r: '42',
                    fill: 'none',
                    stroke: device.fill,
                    'stroke-width': '17',
                    pathLength: '100',
                    'stroke-dasharray': `${device.value} ${100 - device.value}`,
                    'stroke-dashoffset': String(-start),
                  })
                }),
              ),
            h.div.class('grid grid-cols-3 gap-2').children(
              deviceCategoryData.map((device) =>
                h.div
                  .key(device.name)
                  .class('text-center')
                  .children(
                    h.p.class('text-[10px] text-muted-foreground').children(device.name),
                    h.p.class('mt-1 text-xs font-medium tabular-nums').children(`${device.value}%`),
                  ),
              ),
            ),
          ),
        ],
      }),
    ],
  })
}

export function BreakdownCard<Msg>(
  h: Html.H<Msg>,
  title: string,
  label: string,
  rows: ReadonlyArray<BreakdownRow>,
) {
  const max = Math.max(1, ...rows.map((row) => row.value))
  return Card(h, {
    size: 'compact',
    className: 'border border-border/50 bg-card',
    children: (context) => [
      CardHeader(h, { ...context, children: [CardTitle(h, { ...context, children: [title] })] }),
      CardContent(h, {
        ...context,
        children: [
          h.div
            .class(
              'mb-2 flex justify-between text-[10px] uppercase tracking-wider text-muted-foreground',
            )
            .children(h.span.children(label), h.span.children('Visitors')),
          h.dl.class('space-y-1.5').children(
            rows.map((row) =>
              h.div
                .key(row.label)
                .class(
                  'relative flex items-center justify-between overflow-hidden rounded-md px-2 py-1.5 text-xs',
                )
                .children(
                  h.span
                    .attr('aria-hidden', 'true')
                    .class('absolute inset-y-0 left-0 rounded-md bg-[var(--chart-2,#8b5cf6)]/15')
                    .style({ width: `${(row.value / max) * 100}%` }),
                  h.dt.class('relative truncate pr-2').children(row.label),
                  h.dd.class('relative font-medium tabular-nums').children(number(row.value)),
                ),
            ),
          ),
        ],
      }),
    ],
  })
}
