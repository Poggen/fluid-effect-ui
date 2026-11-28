/* @license Bklit docs fixtures, MIT. Sources in effect-ui/charts/NOTICE. */
const docDate = (daysAgo: number) => Date.UTC(2026, 10, 28 - daysAgo)

export const lineChartDocsData = (
  [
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
).map(([users, pageviews], index) => ({
  date: docDate(29 - index),
  users,
  pageviews,
}))

export const areaChartDocsData = (
  [
    [12000, 8500],
    [13500, 9200],
    [11000, 7800],
    [14500, 10100],
    [13800, 9400],
    [15200, 10800],
    [16000, 11200],
    [14800, 10500],
    [15500, 10900],
    [14200, 9800],
    [16800, 11800],
    [17500, 12400],
    [16200, 11500],
    [15800, 11200],
    [17200, 12100],
    [18500, 13200],
    [17800, 12600],
    [16500, 11700],
    [19200, 13800],
    [18800, 13400],
    [17500, 12400],
    [19800, 14200],
    [20500, 14800],
    [19200, 13600],
    [21000, 15200],
    [21800, 15800],
    [20500, 14600],
    [22500, 16200],
    [23200, 16800],
    [24000, 17400],
  ] as const
).map(([revenue, costs], index) => ({
  date: docDate(29 - index),
  revenue,
  costs,
}))

export const barChartDocsData = [
  { month: 'Jan', revenue: 12000, profit: 4500 },
  { month: 'Feb', revenue: 15500, profit: 5200 },
  { month: 'Mar', revenue: 11000, profit: 3800 },
  { month: 'Apr', revenue: 18500, profit: 7100 },
  { month: 'May', revenue: 16800, profit: 5400 },
  { month: 'Jun', revenue: 21200, profit: 8800 },
]

export const scatterChartDocsData = Array.from({ length: 24 }, (_, i) => ({
  date: Date.UTC(2023, i, 1),
  sessions: Math.floor(140 + Math.sin(i / 3) * 90 + ((i * 11) % 40)),
  conversions: Math.floor(70 + Math.cos(i / 2.5) * 55 + ((i * 7) % 35)),
}))

export const candlestickChartDocsData = [
  { date: Date.UTC(2024, 0, 1), open: 100, high: 108, low: 96, close: 104 },
  { date: Date.UTC(2024, 0, 2), open: 104, high: 112, low: 101, close: 109 },
  { date: Date.UTC(2024, 0, 3), open: 109, high: 115, low: 105, close: 108 },
  { date: Date.UTC(2024, 0, 4), open: 108, high: 114, low: 102, close: 110 },
  { date: Date.UTC(2024, 0, 5), open: 110, high: 118, low: 108, close: 115 },
  { date: Date.UTC(2024, 0, 6), open: 115, high: 120, low: 111, close: 113 },
  { date: Date.UTC(2024, 0, 7), open: 113, high: 119, low: 110, close: 117 },
  { date: Date.UTC(2024, 0, 8), open: 117, high: 124, low: 115, close: 121 },
  { date: Date.UTC(2024, 0, 9), open: 121, high: 126, low: 118, close: 120 },
  { date: Date.UTC(2024, 0, 10), open: 120, high: 128, low: 117, close: 125 },
]

const DAY_MS = 86_400_000
const START_MS = Date.UTC(2024, 0, 1, 12, 0, 0)
const COMPOSED_DEMO_DAY_COUNT = 30

function smoothCycle(i: number, phase: number): number {
  const u = i / (COMPOSED_DEMO_DAY_COUNT - 1)
  return Math.sin(u * Math.PI * 2 + phase)
}

export const composedDocsData = Array.from({ length: COMPOSED_DEMO_DAY_COUNT }, (_, i) => {
  const units = Math.round(
    46 + 14 * smoothCycle(i, 0.35) + 6 * Math.sin(i / 14) + (i / COMPOSED_DEMO_DAY_COUNT) * 10,
  )
  const revenue = Math.round(
    96 + 11 * smoothCycle(i, 1.05) + 5 * Math.sin(i / 17) + (i / COMPOSED_DEMO_DAY_COUNT) * 18,
  )
  const runRate = Math.round(
    82 + 9 * smoothCycle(i, 1.9) + 5 * Math.cos(i / 16) + (i / COMPOSED_DEMO_DAY_COUNT) * 8,
  )
  return {
    date: START_MS + i * DAY_MS,
    units: Math.max(18, Math.min(95, units)),
    revenue: Math.max(72, Math.min(155, revenue)),
    runRate: Math.max(62, Math.min(118, runRate)),
  }
})

export const radarDocsMetrics = [
  { key: 'engagement', label: 'Engagement' },
  { key: 'pagesPerSession', label: 'Pages/Session' },
  { key: 'sessionDuration', label: 'Session Duration' },
  { key: 'conversionRate', label: 'Conversion' },
  { key: 'bounceInverse', label: 'Retention' },
]

export const radarDocsData = [
  {
    label: 'Google Search',
    color: '#3b82f6',
    values: {
      engagement: 72,
      pagesPerSession: 68,
      sessionDuration: 70,
      conversionRate: 75,
      bounceInverse: 65,
    },
  },
  {
    label: 'Display Ads',
    color: '#f59e0b',
    values: {
      engagement: 85,
      pagesPerSession: 45,
      sessionDuration: 40,
      conversionRate: 30,
      bounceInverse: 88,
    },
  },
  {
    label: 'Newsletter',
    color: '#10b981',
    values: {
      engagement: 45,
      pagesPerSession: 90,
      sessionDuration: 92,
      conversionRate: 88,
      bounceInverse: 42,
    },
  },
  {
    label: 'Social',
    color: '#ec4899',
    values: {
      engagement: 95,
      pagesPerSession: 35,
      sessionDuration: 25,
      conversionRate: 55,
      bounceInverse: 78,
    },
  },
]

export const pieDocsData = [
  { label: 'Electronics', value: 4250, color: '#0ea5e9' },
  { label: 'Clothing', value: 3120, color: '#a855f7' },
  { label: 'Food', value: 2100, color: '#f59e0b' },
  { label: 'Home', value: 1580, color: '#10b981' },
  { label: 'Other', value: 1050, color: '#ef4444' },
]

export const ringDocsData = [
  { label: 'Organic', value: 4250, maxValue: 5000, color: '#0ea5e9' },
  { label: 'Paid', value: 3120, maxValue: 5000, color: '#a855f7' },
  { label: 'Email', value: 2100, maxValue: 5000, color: '#f59e0b' },
  { label: 'Social', value: 1580, maxValue: 5000, color: '#10b981' },
  { label: 'Referral', value: 1050, maxValue: 5000, color: '#ef4444' },
  { label: 'Direct', value: 747, maxValue: 5000, color: '#6366f1' },
]

export const gaugeDocsProps = {
  value: 66,
  centerValue: 428_000,
  defaultLabel: 'ARR run rate',
  spacing: 25,
  inactiveFillOpacity: 0.4,
  formatOptions: { style: 'currency' as const, currency: 'USD', maximumFractionDigits: 0 },
}

export const funnelDocsData = [
  { label: 'Visitors', value: 12400, displayValue: '12.4k' },
  { label: 'Leads', value: 6800, displayValue: '6.8k' },
  { label: 'Qualified', value: 3200, displayValue: '3.2k' },
  { label: 'Proposals', value: 1500, displayValue: '1.5k' },
  { label: 'Closed', value: 620, displayValue: '620' },
]

export const sankeyDocsData = {
  nodes: [
    { name: 'Organic Search', category: 'source' as const },
    { name: 'Paid Search', category: 'source' as const },
    { name: 'Paid Social', category: 'source' as const },
    { name: 'Email', category: 'source' as const },
    { name: 'Referral', category: 'source' as const },
    { name: 'Direct', category: 'source' as const },
    { name: 'Blog', category: 'landing' as const },
    { name: 'Pricing', category: 'landing' as const },
    { name: 'Product', category: 'landing' as const },
    { name: 'Docs', category: 'landing' as const },
    { name: 'Homepage', category: 'landing' as const },
    { name: 'Converted', category: 'outcome' as const },
    { name: 'Engaged', category: 'outcome' as const },
    { name: 'Bounced', category: 'outcome' as const },
  ],
  links: [
    { source: 0, target: 6, value: 4200 },
    { source: 0, target: 9, value: 2800 },
    { source: 0, target: 7, value: 1500 },
    { source: 1, target: 7, value: 3100 },
    { source: 1, target: 8, value: 2200 },
    { source: 1, target: 6, value: 800 },
    { source: 2, target: 6, value: 2800 },
    { source: 2, target: 10, value: 1900 },
    { source: 2, target: 8, value: 600 },
    { source: 3, target: 7, value: 2100 },
    { source: 3, target: 8, value: 1400 },
    { source: 3, target: 6, value: 900 },
    { source: 4, target: 6, value: 1800 },
    { source: 4, target: 9, value: 1200 },
    { source: 4, target: 7, value: 700 },
    { source: 5, target: 10, value: 3500 },
    { source: 5, target: 7, value: 1800 },
    { source: 5, target: 8, value: 1100 },
    { source: 6, target: 11, value: 2100 },
    { source: 6, target: 12, value: 4800 },
    { source: 6, target: 13, value: 3600 },
    { source: 7, target: 11, value: 4500 },
    { source: 7, target: 12, value: 3200 },
    { source: 7, target: 13, value: 1500 },
    { source: 8, target: 11, value: 2800 },
    { source: 8, target: 12, value: 1900 },
    { source: 8, target: 13, value: 600 },
    { source: 9, target: 11, value: 800 },
    { source: 9, target: 12, value: 2400 },
    { source: 9, target: 13, value: 800 },
    { source: 10, target: 11, value: 1200 },
    { source: 10, target: 12, value: 1800 },
    { source: 10, target: 13, value: 2400 },
  ],
}

export const sunburstDocsData = {
  name: 'Revenue',
  children: [
    {
      name: 'Product',
      children: [
        {
          name: 'Enterprise',
          children: [
            {
              name: 'North America',
              children: [
                { name: 'Direct', value: 52 },
                { name: 'Channel', value: 38 },
              ],
            },
            { name: 'EMEA', value: 60 },
            { name: 'APAC', value: 48 },
          ],
        },
        {
          name: 'Pro',
          children: [
            { name: 'Teams', value: 90 },
            { name: 'Solo', value: 55 },
          ],
        },
        { name: 'Starter', value: 95 },
      ],
    },
    {
      name: 'Services',
      children: [
        {
          name: 'Consulting',
          children: [
            { name: 'Strategy', value: 72 },
            { name: 'Implementation', value: 88 },
          ],
        },
        {
          name: 'Support',
          children: [
            { name: 'Premium', value: 48 },
            { name: 'Standard', value: 42 },
          ],
        },
        { name: 'Training', value: 55 },
      ],
    },
    {
      name: 'Partners',
      children: [
        { name: 'Referrals', value: 120 },
        { name: 'Affiliates', value: 75 },
        {
          name: 'Resellers',
          children: [
            { name: 'Regional', value: 64 },
            { name: 'Global', value: 46 },
          ],
        },
      ],
    },
    {
      name: 'Other',
      children: [
        { name: 'Licensing', value: 85 },
        { name: 'Events', value: 42 },
      ],
    },
  ],
}
