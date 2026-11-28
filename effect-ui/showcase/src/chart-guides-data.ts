/* @license Bklit chart guide fixtures, MIT. Sources in effect-ui/charts/NOTICE. */
const days = 24
const valueAt = (i: number) =>
  Math.round(
    140 + 4.2 * i + Math.sin(i / 3.6) * 22 + Math.cos(i / 1.45) * 11 + Math.sin(i / 0.62) * 6,
  )

export const rangeData = Array.from({ length: days }, (_, i) => {
  const value = valueAt(i)
  return {
    date: Date.UTC(2024, 0, i + 1),
    value,
    valueUpper: Math.round(value + value * 0.12 * (0.75 + 0.25 * Math.sin(i / 1.9))),
    valueLower: Math.round(value - value * 0.12 * (0.75 + 0.25 * Math.cos(i / 2.6))),
  }
})

export const gapData = rangeData.map(({ date, value }, i) => ({
  date,
  actual: value,
  projected: Math.round(138 + 4.3 * i),
}))

export const temperatureData = Array.from({ length: 30 }, (_, i) => {
  const mid = 18 + Math.sin(i / 5.2) * 5 + Math.cos(i / 2.3) * 1.5
  const spread = 4.5 + Math.sin(i / 3.1 + 1) * 1.8
  return {
    date: Date.UTC(2024, 5, i + 1),
    low: Math.round(mid - spread),
    high: Math.round(mid + spread),
  }
})

export const teamsData = Array.from({ length: days }, (_, i) => {
  const teamA = 34 + Math.sin(i / 3.4) * 9 + i * 0.6
  const teamB = 62 + Math.cos(i / 4.1) * 10 - i * 0.4
  const spreadA = 6 + Math.sin(i / 2.2) * 2
  const spreadB = 8 + Math.cos(i / 2.7) * 3
  return {
    date: Date.UTC(2024, 0, i + 1),
    teamA: Math.round(teamA),
    teamB: Math.round(teamB),
    teamAMin: Math.round(teamA - spreadA),
    teamAMax: Math.round(teamA + spreadA * 1.2),
    teamBMin: Math.round(teamB - spreadB * 1.1),
    teamBMax: Math.round(teamB + spreadB),
  }
})

const prices = Array.from({ length: 60 }, (_, i) => {
  const shock = i > 34 && i < 44 ? Math.sin((i - 34) / 3) * 18 : 0
  return Math.round(
    120 + 1.6 * i + Math.sin(i / 6.5) * 26 + Math.sin(i / 1.3) * 9 + Math.cos(i / 0.71) * 6 + shock,
  )
})
const period = 10
export const bollingerData = prices.map((price, i) => {
  const date = Date.UTC(2024, 0, i + 1)
  if (i + 1 < period) return { date, price, priceLower: null, priceUpper: null, priceSma: null }
  const recent = prices.slice(i + 1 - period, i + 1)
  const mean = recent.reduce((sum, value) => sum + value, 0) / period
  const deviations = Math.sqrt(recent.reduce((sum, value) => sum + (value - mean) ** 2, 0) / period)
  return {
    date,
    price,
    priceLower: mean - 2 * deviations,
    priceUpper: mean + 2 * deviations,
    priceSma: mean,
  }
})

const projectDay = (i: number) => Date.UTC(2026, 9, i + 1)
export const due = projectDay(14)
export const progressData = Array.from({ length: 22 }, (_, i) => {
  const u = i / 21
  return {
    date: projectDay(i),
    scope: Math.round(48 * (1 - Math.exp(-u * 6)) + 2 * u),
    started: Math.round(46 * (1 - Math.exp(-u * 2.6))),
    completed: Math.round(43 * (1 - Math.exp(-u * 2.2))),
  }
})
export const barDailyData = Array.from({ length: 21 }, (_, i) => ({
  date: projectDay(i),
  issues: Math.round((i % 7 === 3 || i % 7 === 4 ? 2 : 8) + Math.abs(Math.sin(i * 1.3)) * 6),
}))
export const launch = Date.UTC(2026, 9, 1)
export const longRangeData = Array.from({ length: 120 }, (_, i) => ({
  date: Date.UTC(2026, 6, i + 1),
  value: Math.round(320 + Math.sin(i / 6) * 60 + i * 2.4),
}))

function smoothCycle(i: number, phase: number) {
  return Math.sin((i / 29) * Math.PI * 2 + phase)
}
export const composedData = Array.from({ length: 30 }, (_, i) => ({
  date: Date.UTC(2024, 0, i + 1, 12),
  units: Math.max(
    18,
    Math.min(95, Math.round(46 + 14 * smoothCycle(i, 0.35) + 6 * Math.sin(i / 14) + i / 3)),
  ),
  revenue: Math.max(
    72,
    Math.min(155, Math.round(96 + 11 * smoothCycle(i, 1.05) + 5 * Math.sin(i / 17) + i * 0.6)),
  ),
}))
export const trendAreaData = [186, 305, 237, 273, 209, 314, 352, 298].map((desktop, i) => ({
  date: Date.UTC(2024, i, 1),
  desktop,
}))
export const trendBarData = [
  { month: 'Jan', revenue: 3200 },
  { month: 'Feb', revenue: 4100 },
  { month: 'Mar', revenue: 3600 },
  { month: 'Apr', revenue: 4800 },
  { month: 'May', revenue: 4300 },
  { month: 'Jun', revenue: 5400 },
]
export const trendHorizontalData = [
  { browser: 'Chrome', users: 820 },
  { browser: 'Safari', users: 640 },
  { browser: 'Firefox', users: 520 },
  { browser: 'Edge', users: 410 },
  { browser: 'Opera', users: 220 },
]

export const trendLineData = Array.from({ length: 10 }, (_, i) => ({
  date: Date.UTC(2024, 0, i + 1),
  value: Math.max(
    10,
    Math.floor(
      120 +
        5.5 * i +
        Math.sin(i / 4.4) * 24 +
        Math.cos(i / 1.65) * 16 +
        Math.sin(i / 0.68) * 10 +
        Math.cos(i / 2.95) * 7,
    ),
  ),
}))
