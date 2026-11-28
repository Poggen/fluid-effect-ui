import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { TimeSeriesProps, resolvedSeries } from './time-series-props'
import { timeSeriesScene, timeSeriesScope } from './engine.js'
import { formatTimeSeriesValue, seriesUnit } from './time-series-format'
import { serverScene } from './server-scene'

export const TimeSeriesFallback = Html.component({
  name: 'Bklit.TimeSeriesFallback',
  props: TimeSeriesProps,
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) => {
    const props = h.props
    const series = resolvedSeries(props)
    const rows =
      props.fallbackTableRowLimit === undefined
        ? props.data
        : props.data.slice(0, props.fallbackTableRowLimit)
    const hasDetail = rows.some((point) => point.detail !== undefined)
    return h.div.attr('data-chart-fallback', '').children(
      h.div
        .class(timeSeriesScope(props.id))
        .attr('data-bkm-kit', props.id)
        .style({
          position: 'relative',
          width: `${props.width ?? 640}px`,
          height: `${props.height ?? 300}px`,
          maxWidth: '100%',
        })
        .children(
          serverScene(h, timeSeriesScene(props), props.id, props.ariaLabel).attr(
            'aria-description',
            props.ariaDescription,
          ),
        ),
      h.table
        .style({
          position: 'absolute',
          width: '1px',
          height: '1px',
          overflow: 'hidden',
          clipPath: 'inset(50%)',
        })
        .children(
          h.caption.children(
            props.ariaLabel,
            rows.length < props.data.length &&
              ` (Showing ${rows.length} of ${props.data.length} rows)`,
          ),
          h.thead.children(
            h.tr.children(
              h.th.attr('scope', 'col').children('Time'),
              series.map((item) => h.th.attr('scope', 'col').children(item.label ?? item.dataKey)),
              hasDetail ? h.th.attr('scope', 'col').children('Detail') : [],
            ),
          ),
          h.tbody.children(
            rows.map((point) =>
              h.tr.key(String(point.date)).children(
                h.th
                  .attr('scope', 'row')
                  .children(point.category ?? String(point[props.xDataKey ?? 'date'])),
                series.map((item) => {
                  const unit = seriesUnit(props, item)
                  const value = point[item.dataKey]
                  return h.td.children(
                    unit === undefined && typeof value === 'number'
                      ? String(value)
                      : formatTimeSeriesValue(value, unit),
                  )
                }),
                hasDetail ? h.td.children(point.detail ?? '') : [],
              ),
            ),
          ),
        ),
    )
  },
})
