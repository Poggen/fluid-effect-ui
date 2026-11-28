import type { BarChartProps } from './options'
import type { BarSeries } from './model'
import { resolveBarSeries } from './model'
import { scopedPatternId } from '../kit/pattern/resources-runtime'

export const hasSquarePaints: <Row>(props: BarChartProps<Row>) => boolean =
  function hasSquarePaints<Row>(props: BarChartProps<Row>) {
    return (props.orientation !== 'horizontal' &&
      props.stacked !== true &&
      resolveBarSeries(props.children).some(
        (series) => series.squares?.useGradient === true,
      )) satisfies boolean
  }

export const squareFill: (uid: string, series: BarSeries, row: number) => string =
  function squareFill(uid: string, series: BarSeries, row: number) {
    const props = series.squares

    if (props?.useGradient !== true) {
      return series.fill
    }

    const ids = squarePaintIds(uid, series.index, row)

    const patterned =
      series.fill.startsWith('url(') &&
      props.patternPreset !== undefined &&
      props.patternPreset !== 'none'

    return `url(#${patterned ? ids.pattern : ids.gradient})`
  }

const paintId: (series: number, row: number, role: string) => string = (
  series: number,
  row: number,
  role: string,
) => `square-${series}-${row}-${role}`

export function squarePaintIds(uid: string, series: number, row: number) {
  return {
    gradient: scopedPatternId(`${uid}-square-paints`, paintId(series, row, 'gradient')),
    pattern: scopedPatternId(`${uid}-square-paints`, paintId(series, row, 'pattern')),
  }
}
