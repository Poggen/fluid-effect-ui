/* @license Lucide icon geometry. See NOTICE (lucide-react.txt). */
import type { Html } from '@effect/ui/html'
import {
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
} from '@effect-ui-visuals/fluid/breadcrumb'
import { Schema } from 'effect'
import type { Appearance } from './preferences'
import { tabsDemoIcon } from './tabs-demo-icons'

const Kind = Schema.Literals(['icons', 'separator', 'links'])
export const isCompoundBreadcrumb = Schema.is(Kind)

const paths = {
  Projects: [
    'M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z',
  ],
  Website: ['M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20', 'M2 12h20'],
  Design: [
    'M12 22a1 1 0 0 1 0-20 10 9 0 0 1 10 9 5 5 0 0 1-5 5h-2.25a1.75 1.75 0 0 0-1.4 2.8l.3.4a1.75 1.75 0 0 1-1.4 2.8z',
  ],
  'Roadmap.md': [
    'M6 22a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h8a2.4 2.4 0 0 1 1.704.706l3.588 3.588A2.4 2.4 0 0 1 20 8v12a2 2 0 0 1-2 2z',
    'M14 2v5a1 1 0 0 0 1 1h5',
    'M10 9H8',
    'M16 13H8',
    'M16 17H8',
  ],
} as const
const iconTrail = ['Home', 'Projects', 'Website', 'Design'] as const
const referenceLinks = [
  { label: 'Button', href: '/components/button' },
  { label: 'Dropdown', href: '/components/dropdown' },
] as const
const standardLinks = [
  { label: 'Home', href: '#' },
  { label: 'Docs', href: '#' },
]

function icon<Msg>(h: Html.H<Msg>, label: keyof typeof paths | 'Home') {
  if (label === 'Home') return tabsDemoIcon(h, 'Home').attr('stroke-width', '2')
  return h.svg
    .attrs({
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      stroke: 'currentColor',
      'stroke-width': '2',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      fill: 'none',
      'aria-hidden': 'true',
    })
    .children(
      paths[label].map((d) => h.path.attr('d', d)),
      label === 'Website' && h.circle.attrs({ cx: '12', cy: '12', r: '10' }),
      label === 'Design' &&
        [
          ['13.5', '6.5'],
          ['17.5', '10.5'],
          ['6.5', '12.5'],
          ['8.5', '7.5'],
        ].map(([cx, cy]) => h.circle.attrs({ cx, cy, r: '.5', fill: 'currentColor' })),
    )
}

export function breadcrumbCompoundDemo<Msg>(
  h: Html.H<Msg>,
  appearance: typeof Appearance.Type,
  kind: typeof Kind.Type,
) {
  const common = { ...appearance, ...(kind === 'separator' ? { separator: '/' } : {}) }
  const finish = kind === 'icons' ? 'Roadmap.md' : 'Breadcrumb'
  const items =
    kind === 'icons'
      ? iconTrail.map((label) => ({
          label,
          href: '#',
          children: [
            icon(h, label),
            label !== 'Home' && h.span.class('min-w-0 truncate').children(label),
          ],
        }))
      : kind === 'links'
        ? referenceLinks
        : standardLinks
  return h.nav
    .attr('aria-label', kind + ' breadcrumb')
    .class('min-w-0 w-full' + (kind === 'icons' ? ' overflow-x-auto scrollbar-hide' : ''))
    .children(
      BreadcrumbList(h, {
        ...appearance,
        ...(kind === 'icons' ? { className: 'w-max' } : {}),
        children: [
          ...items.map(({ label, href, ...options }, index) =>
            BreadcrumbItem(h, {
              children: [
                BreadcrumbLink(h, {
                  ...common,
                  ...options,
                  id: kind + '-' + index,
                  label,
                  href,
                }).on('click', () => undefined, { preventDefault: true }),
              ],
            }),
          ),
          BreadcrumbItem(h, {
            children: [
              BreadcrumbPage(h, {
                ...common,
                id: kind + '-current',
                label: finish,
                ...(kind === 'icons'
                  ? {
                      children: [
                        icon(h, 'Roadmap.md'),
                        h.span.class('min-w-0 truncate').children(finish),
                      ],
                    }
                  : {}),
              }),
            ],
          }),
        ],
      }),
    )
}
