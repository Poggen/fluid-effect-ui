import type { Html } from 'effect/ui/html'
import { NavMenu } from '@effect-ui-visuals/fluid/nav-menu'
import { SidebarContent } from '@effect-ui-visuals/fluid/sidebar'
import { GlobalSearch } from './global-search'
import type { Appearance, AppearancePatch } from './preferences'
import { Routes, pages, pageKey } from './routes'

const system = [
  'FluidHover',
  'Motion',
  'Reveal',
  'Scrollbars',
  'Sizes',
  'Skill',
  'Surfaces',
  'Typography',
]
const groups = [
  { label: 'Start', pages: pages.slice(0, 4) },
  {
    label: 'System',
    pages: system.flatMap((tag) => pages.filter(({ route }) => route._tag === tag)),
  },
  ...[
    { label: 'Components', prefix: '/components/' },
    { label: 'Bklit charts', prefix: '/charts/' },
    { label: 'Ramka', prefix: '/ramka/' },
  ].map(({ label, prefix }) => ({
    label,
    pages: pages
      .filter(({ route }) => Routes.printPath(route).startsWith(prefix))
      .sort((left, right) => left.name.localeCompare(right.name)),
  })),
  {
    label: 'Mapcn',
    pages: pages.filter(({ route }) => route._tag === 'Mapcn' || route._tag === 'MapcnExample'),
  },
]

export function siteNavigation<Msg>(
  h: Html.H<Msg>,
  {
    appearance,
    search,
    current,
    placement,
  }: {
    appearance: typeof Appearance.Type
    search: typeof AppearancePatch.Type
    current: string
    placement: 'desktop' | 'mobile'
  },
) {
  return [
    h.div.class('shrink-0 px-2 pt-2 pb-2').children(
      GlobalSearch(h, {
        key: 'search-' + placement,
        props: { appearance, search, keyboardShortcut: placement === 'desktop' },
      }),
    ),
    SidebarContent(h, {
      className: 'gap-6 px-2 pb-6',
      children: groups.map(({ label, pages }) =>
        h.div.key(label).children(
          label !== 'Start' &&
            h.div
              .class(
                'mx-2 mb-1 flex h-9 items-center justify-between border-b border-border text-site-caption',
              )
              .children(
                label,
                h.span.class('tabular-nums text-muted-foreground').children(String(pages.length)),
              ),
          NavMenu(h, {
            key: 'navigation-' + label,
            ariaLabel: label,
            current,
            size: appearance.size,
            shape: appearance.shape,
            items: pages.map(({ route, name }) => ({
              value: pageKey(route),
              label: name,
              href: Routes.print({ ...route, search: { ...route.search, ...search } }),
            })),
          }),
        ),
      ),
    }),
  ]
}
