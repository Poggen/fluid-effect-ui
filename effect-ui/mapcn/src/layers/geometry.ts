import type { LngLat } from '../runtime.js'

export type RouteAnchor = 'start' | 'end' | 'progress' | number

export interface RouteMeasure {
  readonly cumulative: ReadonlyArray<number>
  readonly total: number
}

export function clampFraction(value: number): number {
  return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0
}

/** Same equirectangular distance approximation as mapcn's route anchors. */
export function measureRoute(coordinates: ReadonlyArray<LngLat>): RouteMeasure {
  if (coordinates.length < 2) return { cumulative: [], total: 0 }
  const cumulative = [0]
  let total = 0
  for (let index = 1; index < coordinates.length; index++) {
    const previous = coordinates[index - 1]
    const current = coordinates[index]
    if (!previous || !current) continue
    const midLat = ((previous[1] + current[1]) / 2) * (Math.PI / 180)
    total += Math.hypot((current[0] - previous[0]) * Math.cos(midLat), current[1] - previous[1])
    cumulative.push(total)
  }
  return { cumulative, total }
}

function segmentAt(measure: RouteMeasure, target: number): number {
  let low = 0
  let high = measure.cumulative.length - 1
  while (low < high) {
    const mid = Math.floor((low + high) / 2)
    if ((measure.cumulative[mid] ?? 0) < target) low = mid + 1
    else high = mid
  }
  return Math.min(Math.max(0, low - 1), measure.cumulative.length - 2)
}

export function pointAtFraction(
  coordinates: ReadonlyArray<LngLat>,
  measure: RouteMeasure,
  fraction: number,
): LngLat | null {
  const first = coordinates[0]
  if (!first) return null
  if (coordinates.length === 1 || measure.total === 0) return first
  const target = measure.total * clampFraction(fraction)
  const index = segmentAt(measure, target)
  const from = coordinates[index]
  const to = coordinates[index + 1]
  if (!from || !to) return first
  const start = measure.cumulative[index] ?? 0
  const length = (measure.cumulative[index + 1] ?? start) - start
  const ratio = length === 0 ? 0 : (target - start) / length
  return [from[0] + (to[0] - from[0]) * ratio, from[1] + (to[1] - from[1]) * ratio]
}

export function sliceAtFraction(
  coordinates: ReadonlyArray<LngLat>,
  measure: RouteMeasure,
  fraction: number,
): ReadonlyArray<LngLat> {
  const t = clampFraction(fraction)
  if (coordinates.length < 2 || t <= 0 || measure.total === 0) return []
  if (t >= 1) return coordinates
  const point = pointAtFraction(coordinates, measure, t)
  const slice = coordinates.slice(0, segmentAt(measure, measure.total * t) + 1)
  if (point) slice.push(point)
  return slice
}

/** Quadratic mapcn arc, unwrapped across the shorter antimeridian direction. */
export function buildArcCoordinates(
  from: LngLat,
  to: LngLat,
  curvature = 0.2,
  samples = 64,
): ReadonlyArray<LngLat> {
  const dxRaw = to[0] - from[0]
  const x = dxRaw > 180 ? to[0] - 360 : dxRaw < -180 ? to[0] + 360 : to[0]
  const dx = x - from[0]
  const dy = to[1] - from[1]
  const length = Math.hypot(dx, dy)
  if (length === 0 || curvature === 0) return [from, [x, to[1]]]
  const cx = (from[0] + x) / 2 - dy * curvature
  const cy = (from[1] + to[1]) / 2 + dx * curvature
  const count = Number.isFinite(samples) ? Math.max(2, Math.floor(samples)) : 64
  return Array.from({ length: count + 1 }, (_, index): LngLat => {
    const t = index / count
    const inverse = 1 - t
    return [
      inverse * inverse * from[0] + 2 * inverse * t * cx + t * t * x,
      inverse * inverse * from[1] + 2 * inverse * t * cy + t * t * to[1],
    ]
  })
}
