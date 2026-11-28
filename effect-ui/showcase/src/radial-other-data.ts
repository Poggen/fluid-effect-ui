/* @license Bklit radial docs fixtures, MIT. See effect-ui/charts/NOTICE. */
import type { RadialSeries } from '@effect-ui-visuals/charts/radial-chart'
interface DeviceStorage extends Record<string, string | number | null> {
  device: string
  capacity: number
  photos: number
  apps: number
  documents: number
  system: number
}

export const storageSeries: RadialSeries[] = [
  { dataKey: 'photos', label: 'Photos', color: 'var(--chart-1)' },
  { dataKey: 'apps', label: 'Apps', color: 'var(--chart-2)' },
  { dataKey: 'documents', label: 'Documents', color: 'var(--chart-3)' },
  { dataKey: 'system', label: 'System', color: 'var(--chart-4)' },
]

/** Innermost ring first. */
const storageData: DeviceStorage[] = [
  {
    device: 'Phone',
    capacity: 256,
    photos: 118,
    apps: 54,
    documents: 9,
    system: 22,
  },
  {
    device: 'Laptop',
    capacity: 1024,
    photos: 212,
    apps: 168,
    documents: 236,
    system: 74,
  },
  {
    device: 'Cloud',
    capacity: 2048,
    photos: 846,
    apps: 0,
    documents: 412,
    system: 0,
  },
]

const KEYS = ['photos', 'apps', 'documents', 'system'] as const

/** Each ring is drawn as % of its own device's capacity. */
export const storageShareData = storageData.map((d) => {
  const share: Record<string, string | number | null> = {
    ...d,
    used: KEYS.reduce((sum, key) => sum + d[key], 0),
  }
  for (const key of KEYS) {
    share[key] = (100 * d[key]) / d.capacity
  }
  return share
})

export const totalCapacity = storageData.reduce((sum, d) => sum + d.capacity, 0)
export const totalUsed = storageData.reduce(
  (sum, d) => sum + KEYS.reduce((s, key) => s + d[key], 0),
  0,
)

// ---------------------------------------------------------------------------
// Center
// ---------------------------------------------------------------------------

interface EnergyHour extends Record<string, string | number | null> {
  time: string
  /** kWh from rooftop solar (null after "now") */
  solar: number | null
  /** kWh bought from the grid (null after "now") */
  grid: number | null
  /** Forecast total use, kWh */
  forecast: number
}

/** [solar, grid, forecast] kWh per hour, 00:00 → 23:00 — a full metered day */
const usage: [number, number, number][] = [
  [0, 0.6, 0.6],
  [0, 0.5, 0.5],
  [0, 0.4, 0.4],
  [0, 0.4, 0.4],
  [0, 0.5, 0.5],
  [0, 0.7, 0.7],
  [0.1, 1.3, 1.4],
  [0.4, 1.6, 2],
  [0.9, 1, 1.8],
  [1.3, 0.3, 1.5],
  [1.6, 0.1, 1.6],
  [1.8, 0, 1.7],
  [1.9, 0.2, 2],
  [1.8, 0.1, 1.8],
  [1.5, 0.2, 1.7],
  [1.1, 0.9, 1.9],
  [0.7, 1.4, 2.2],
  [0.3, 2.6, 2.8],
  [0.1, 3, 3.2],
  [0, 2.9, 3],
  [0, 2.7, 2.6],
  [0, 1.9, 2],
  [0, 1.4, 1.3],
  [0, 0.8, 0.8],
]

/** Metered readings up to `nowHour` (inclusive); later hours are forecast only. */
export function energyDataUntil(nowHour: number): EnergyHour[] {
  return usage.map(([solar, grid, forecast], hour) => ({
    time: `${String(hour).padStart(2, '0')}:00`,
    solar: hour <= nowHour ? solar : null,
    grid: hour <= nowHour ? grid : null,
    forecast,
  }))
}

export const energySeries: RadialSeries[] = [
  { dataKey: 'solar', label: 'Solar', color: 'var(--chart-2)' },
  { dataKey: 'grid', label: 'Grid', color: 'var(--chart-1)' },
]

// ---------------------------------------------------------------------------
// Center
// ---------------------------------------------------------------------------
