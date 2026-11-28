import type { Interaction } from './state'
import { timeSeriesChartPhase } from './state'

/** Renderer-owned guides share the chart scope; no detached frame, timer or Effect runtime. */
export function guideMotionResource(element: HTMLElement) {
  const entries = new Map<
    SVGElement,
    { visible: boolean; generation: number; animation?: Animation | undefined }
  >()
  return {
    update(state: Interaction, bar = false) {
      const reduced =
        element.ownerDocument.defaultView?.matchMedia('(prefers-reduced-motion: reduce)')
          .matches === true
      const phase = timeSeriesChartPhase(state)
      for (const node of element.querySelectorAll<SVGElement>('.bklit-guide')) {
        const trend = node.classList.contains('bklit-guide-trendLine')
        const band = node.classList.contains('bklit-guide-band')
        const enabled =
          !node.classList.contains('bklit-guide-static') &&
          !reduced &&
          state.configuration.animationDuration > 0
        const visible =
          ['revealing', 'ready', 'exitingReady'].includes(phase) &&
          (!trend || !bar || state.revealReady || !enabled)
        let entry = entries.get(node)
        if (entry === undefined) {
          entry = { visible: false, generation: state.generation }
          entries.set(node, entry)
        }
        if (entry.generation !== state.generation) {
          entry.animation?.cancel()
          entry.animation = undefined
          entry.visible = false
          entry.generation = state.generation
        }
        if (!visible) {
          entry.animation?.cancel()
          entry.animation = undefined
          node.style.opacity = '0'
          entry.visible = false
          continue
        }
        if (!entry.visible) {
          entry.animation?.cancel()
          node.style.opacity = '1'
          if (enabled && !band)
            entry.animation = node.animate([{ opacity: 0 }, { opacity: 1 }], {
              duration: 420,
              easing: 'ease-out',
              fill: 'both',
            })
          entry.visible = true
        } else if (!enabled && entry.animation !== undefined) {
          entry.animation.cancel()
          entry.animation = undefined
          node.style.opacity = '1'
        }
      }
      for (const [node, entry] of entries)
        if (!node.isConnected) {
          entry.animation?.cancel()
          entries.delete(node)
        }
    },
    destroy() {
      for (const entry of entries.values()) entry.animation?.cancel()
      entries.clear()
    },
  }
}
