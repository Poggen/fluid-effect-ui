import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { TimeSeriesChart, type TimeSeriesProps } from '@effect-ui-visuals/charts/time-series'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Schema } from 'effect'
import '@effect-ui-visuals/charts/renderer.css'

const date = (daysAgo: number) => Date.UTC(2026, 10, 28 - daysAgo)
const dailyTraffic = [
  [1200, 4500],
  [1350, 4800],
  [1100, 4200],
  [1450, 5100],
  [1380, 4900],
  [1520, 5400],
  [1600, 5800],
  [1480, 5200],
  [1550, 5500],
  [1420, 5000],
  [1680, 6100],
  [1750, 6400],
  [1620, 5900],
  [1580, 5700],
  [1720, 6200],
  [1850, 6800],
  [1780, 6500],
  [1650, 6000],
  [1920, 7100],
  [1880, 6900],
  [1750, 6400],
  [1980, 7300],
  [2050, 7600],
  [1920, 7100],
  [2100, 7800],
  [2180, 8100],
  [2050, 7600],
  [2250, 8400],
  [2320, 8700],
  [2400, 9000],
] as const

const traffic = dailyTraffic.map(([users, pageviews], index) => ({
  date: date(dailyTraffic.length - 1 - index),
  users,
  pageviews,
}))
const events = {
  items: [
    {
      date: date(5),
      icon: '🚀',
      title: 'v1.2.0 Released',
      description: 'New chart animations',
      href: 'https://github.com/bklit/bklit-ui/releases',
      target: '_blank',
    },
    {
      date: date(5),
      icon: '🐛',
      title: 'Bug Fix',
      description: 'Fixed tooltip positioning',
      href: 'https://github.com/bklit/bklit-ui/issues',
      target: '_blank',
    },
    {
      date: date(5),
      icon: '📦',
      title: 'Dependency Update',
      description: 'Updated motion to v12',
      href: 'https://motion.dev',
      target: '_blank',
    },
    {
      date: date(5),
      icon: '⚡',
      title: 'Performance',
      description: '50% faster renders',
      href: '#performance',
      target: '_self',
    },
    {
      date: date(12),
      icon: '✨',
      title: 'Feature Launch',
      description: 'Added grid support',
      href: '#grid',
      target: '_self',
    },
    {
      date: date(20),
      icon: '🎨',
      title: 'Design Update',
      description: 'New color system',
      href: '#theming',
      target: '_self',
    },
    {
      date: date(20),
      icon: '📝',
      title: 'Docs Updated',
      description: 'Added examples',
      href: '#usage',
      target: '_self',
    },
  ],
} as const satisfies NonNullable<TimeSeriesProps['eventMarkers']>

export const LineVariant = Schema.Literals(['overview', 'loading', 'sweep-loading', 'placeholder'])
const Message = UiSchema.TaggedEnum({ Updated: {}, Toggled: {} })

export const LineDemo = Html.component({
  name: 'Showcase.LineDemo',
  props: Schema.Struct({ variant: LineVariant }),
  model: Schema.Struct({ updates: Schema.Natural, toggled: Schema.Boolean }),
  message: Message,
}).make({
  init: () => ({ updates: 0, toggled: false }),
  update: {
    Updated: ($) => $.evolve({ updates: (count) => count + 1 }),
    Toggled: ($) => $.evolve({ toggled: (current) => !current }),
  },
  view: (h, { updates, toggled }) => {
    const { variant } = h.props
    const placeholder = variant === 'placeholder'
    const overview = variant === 'overview'
    const status = placeholder || (!overview && !toggled) ? 'loading' : 'ready'
    const loadingStyle = variant === 'sweep-loading' ? 'sweep' : 'pulse'
    return h.div.class('w-full min-w-0 space-y-3 px-3 py-4 sm:px-4').children(
      !placeholder &&
        Button(h, {
          variant: 'secondary',
          buttonSize: 'compact',
          children: [
            overview ? 'Update data' : status === 'loading' ? 'Load data' : 'Show loading',
          ],
          onPress: overview ? Message.Updated() : Message.Toggled(),
        }),
      TimeSeriesChart(h, {
        key: variant,
        props: {
          id: 'line-' + variant,
          kind: 'line',
          ariaLabel: 'Line chart',
          responsive: true,
          aspectRatio: 2,
          status,
          loadingLabel: placeholder ? 'Loading' : '',
          animationDuration: placeholder ? 0 : 1100,
          data: placeholder
            ? []
            : updates === 0
              ? traffic
              : traffic.map((point, index) =>
                  index === traffic.length - 1
                    ? { ...point, pageviews: point.pageviews + updates * 300 }
                    : point,
                ),
          yAxes: [],
          xAxis: { tickMode: 'data' },
          series: placeholder
            ? [{ kind: 'line', dataKey: 'skeleton', loadingStyle }]
            : [
                {
                  kind: 'line',
                  dataKey: 'users',
                  label: 'Users',
                  color: 'var(--chart-line-primary)',
                  loadingStyle,
                },
                {
                  kind: 'line',
                  dataKey: 'pageviews',
                  label: 'Pageviews',
                  color: 'var(--chart-line-secondary)',
                  loadingStyle,
                },
              ],
          ...(placeholder ? {} : { tooltip: {}, eventMarkers: events }),
        },
      }),
      overview &&
        h.details.class('w-fit text-xs text-muted-foreground').children(
          h.summary.class('cursor-pointer').children('Chart events'),
          h.ul.class('mt-2 space-y-1').children(
            events.items.map(({ icon, title, description, href, target }) =>
              h.li.key(title).children(
                h.a
                  .attrs({
                    href,
                    target,
                    rel: target === '_blank' ? 'noopener noreferrer' : undefined,
                  })
                  .class('underline underline-offset-2 focus-visible:outline-2')
                  .children(h.span.attr('aria-hidden', 'true').children(icon + ' '), title),
                ' · ',
                description,
              ),
            ),
          ),
        ),
    )
  },
})
