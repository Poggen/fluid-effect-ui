import type { ChartRendererHostOptions, ChartRuntime, ChartValue } from '@tanstack/charts'
import { mountChartRenderer } from '@tanstack/charts/renderer'

export function mountSceneViewport<Row, X extends ChartValue, Y extends ChartValue>(
  container: HTMLElement,
  options: ChartRendererHostOptions<Row, X, Y>,
  runtime?: ChartRuntime<Row, X, Y>,
) {
  const withViewport = (options: ChartRendererHostOptions<Row, X, Y>) =>
    options.width === undefined
      ? {
          ...options,
          onRender: (context: Parameters<NonNullable<typeof options.onRender>>[0]) => {
            const { surface, scene } = context
            const svg = surface.defaultElement ?? surface.element
            if (svg instanceof SVGSVGElement) {
              svg.style.width = `${scene.width}px`
              svg.style.height = `${scene.height}px`
            }
            options.onRender?.(context)
          },
        }
      : options
  const host = mountChartRenderer(container, withViewport(options), runtime)
  return {
    ...host,
    update: (options: ChartRendererHostOptions<Row, X, Y>) => host.update(withViewport(options)),
  }
}
