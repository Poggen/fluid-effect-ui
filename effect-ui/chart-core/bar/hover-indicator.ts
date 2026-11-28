import { attachSpring, motionValue } from 'motion-dom'
import type { BarSnapshot } from './definition'
import type { BarChartProps } from './options'
import { resolveBarSeries } from './model'
import { barValueScales } from './plot'

const svgNamespace = 'http://www.w3.org/2000/svg'

export function mountBarHoverIndicator<Row>(host: HTMLElement) {
  const svg = host.ownerDocument.createElementNS(svgNamespace, 'svg')
  svg.classList.add('absolute', 'inset-0', 'pointer-events-none', 'z-50', 'w-full', 'h-full')
  svg.setAttribute('aria-hidden', 'true')
  svg.dataset.barHoverIndicator = ''
  const reduced = host.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)')
  const byCategory = new Map<number, ReturnType<typeof rectangle>[]>()
  const rectangles = new Map<string, ReturnType<typeof rectangle>>()
  let focus: number | null = null

  function rectangle() {
    const node = host.ownerDocument.createElementNS(svgNamespace, 'rect')
    node.classList.add('fill-[var(--chart-indicator-color)]')
    node.setAttribute('height', '2')
    node.setAttribute('opacity', '0')
    const offset = motionValue(0)
    const opacity = motionValue(0)
    const spring = { stiffness: 300, damping: 30 }
    const releaseOffset = attachSpring(offset, 0, spring)
    const releaseOpacity = attachSpring(opacity, 0, spring)
    const releaseTransform = offset.on('change', (value) =>
      node.setAttribute('transform', `translate(0 ${value})`),
    )
    const releaseAlpha = opacity.on('change', (value) =>
      node.setAttribute('opacity', String(value)),
    )
    return {
      node,
      rise: 0,
      active(active: boolean) {
        node.toggleAttribute('data-active', active)
        const nextOffset = active ? this.rise : 0
        const nextOpacity = active ? 1 : 0
        if (reduced?.matches) {
          offset.jump(nextOffset)
          opacity.jump(nextOpacity)
        } else {
          offset.set(nextOffset)
          opacity.set(nextOpacity)
        }
      },
      destroy() {
        releaseTransform()
        releaseAlpha()
        releaseOffset()
        releaseOpacity()
        offset.stop()
        opacity.stop()
        node.remove()
      },
    }
  }

  function show(category: number | null, active: boolean) {
    if (category === null) return
    for (const rect of byCategory.get(category) ?? []) rect.active(active)
  }

  const preferenceChanged = () => show(focus, true)
  reduced?.addEventListener('change', preferenceChanged)

  return {
    configure(snapshot: BarSnapshot<Row>, props: BarChartProps<Row>) {
      if (!props.hoverIndicator || props.orientation === 'horizontal' || props.stacked) {
        svg.remove()
        for (const rect of rectangles.values()) rect.destroy()
        byCategory.clear()
        rectangles.clear()
        return
      }

      if (!svg.isConnected) host.append(svg)
      svg.setAttribute('viewBox', `0 0 ${snapshot.width} ${snapshot.height}`)
      const { margin, bandWidth, width, height, datums } = snapshot
      const innerWidth = width - margin.left - margin.right
      const innerHeight = height - margin.top - margin.bottom
      const scales = barValueScales(snapshot.valueDomains, innerWidth, innerHeight, false)
      const series = resolveBarSeries(props.children)
      const slot = bandWidth / Math.max(1, series.length)
      const retained = new Set<string>()

      byCategory.clear()
      for (const datum of datums) {
        const start = snapshot.categoryStarts[datum.index]
        const item = series[datum.seriesIndex]
        const scale = item === undefined ? undefined : (scales[item.yAxisId] ?? scales.left)
        if (start === undefined || !Number.isFinite(start) || scale === undefined) continue

        const key = `${datum.index}:${datum.seriesIndex}`
        retained.add(key)
        const rect = rectangles.get(key) ?? rectangle()
        if (!rect.node.isConnected) {
          svg.append(rect.node)
          rectangles.set(key, rect)
        }

        rect.node.setAttribute('x', String(margin.left + start + datum.seriesIndex * slot))
        rect.node.setAttribute('y', String(margin.top + innerHeight))
        rect.node.setAttribute('width', String(slot))
        rect.rise = scale(datum.value) - innerHeight
        const category = byCategory.get(datum.index) ?? []
        category.push(rect)
        byCategory.set(datum.index, category)
      }

      for (const [key, rect] of rectangles) {
        if (retained.has(key)) continue
        rect.destroy()
        rectangles.delete(key)
      }
      show(focus, true)
    },
    focus(category: number | null) {
      if (focus === category) return
      show(focus, false)
      focus = category
      show(focus, true)
    },
    destroy() {
      reduced?.removeEventListener('change', preferenceChanged)
      for (const rect of rectangles.values()) rect.destroy()
      svg.remove()
    },
  }
}
