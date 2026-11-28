/* @license Seeded chart fixtures from the Bklit TanStack showcase, MIT. See effect-ui/charts/NOTICE. */
import { Schema } from 'effect'

function seedOf(key: string) {
  let seed = 2166136261
  for (const char of key) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619)
  return seed
}

function nextRandom(seed: number) {
  const state = (seed + 0x6d2b79f5) | 0
  let mixed = Math.imul(state ^ (state >>> 15), 1 | state)
  mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed
  return { state, value: ((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296 }
}

function seededRandom(key: string) {
  let seed = seedOf(key)
  return () => {
    const next = nextRandom(seed)
    seed = next.state
    return next.value
  }
}

const day = 86_400_000
export const heatmapToday = Date.UTC(2026, 5, 30)
const firstSunday = Date.UTC(2026, 5, 28) - 25 * 7 * day

function heatmapData() {
  const random = seededRandom('heatmap:26')
  const thresholds = [0.45, 0.7, 0.85, 0.93, 0.97, 0.99, 0.997]
  return Array.from({ length: 26 }, (_, week) => {
    const busy = random()
    const burst = busy > 0.78 ? 1.75 : busy < 0.22 ? 0.28 : 0.85 + busy * 0.3
    return {
      bin: week,
      bins: Array.from({ length: 7 }, (_, bin) => {
        const date = firstSunday + (week * 7 + bin) * day
        let count = 0
        if (date <= heatmapToday) {
          const activity = (bin === 0 || bin === 6 ? 0.18 : 0.48) * burst + random() * 0.12
          if (random() <= Math.min(0.9, activity)) {
            const level = random()
            const index = thresholds.findIndex((threshold) => level < threshold)
            count = index < 0 ? 8 : index + 1
          }
        }
        return { bin, date, count }
      }),
    }
  })
}
export const heatmapDocsData = heatmapData()

export const liveIntervalMs = 600
export const liveSeedCount = 30

export const LiveWalk = Schema.Struct({
  seed: Schema.Int,
  price: Schema.Finite,
  momentum: Schema.Finite,
})
export type LiveWalk = typeof LiveWalk.Type

export function liveTick(walk: LiveWalk, time: number, initial = false) {
  const random = nextRandom(walk.seed)
  const change =
    walk.momentum * (initial ? 0.92 : 0.88) + (random.value - 0.48) * (initial ? 0.012 : 0.008)
  const momentum = initial ? change : change * 0.995
  const price = Math.max(walk.price * (1 + momentum), 1)
  return {
    walk: { seed: random.state, price, momentum },
    point: { time, value: Math.round(price * 100) / 100 },
  }
}

export function liveSeed(epoch: number) {
  let walk = { seed: seedOf('liveline:30'), price: 142.5, momentum: 0 }
  const data = Array.from({ length: liveSeedCount }, (_, index) => {
    const time = epoch + ((index - liveSeedCount) * liveIntervalMs) / 1000
    const tick = liveTick(walk, time, true)
    walk = tick.walk
    return tick.point
  })
  return { data, walk }
}
