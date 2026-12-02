import { Schema } from 'effect'

export const mapcnVersion = '0.2.1'
export const mapcnRegistryPath = '/r/mapcn/' + mapcnVersion
export const mapcnNamespace = '@mapcn-effect'
export const mapcnUpstream = 'fd8ce8f7581a80376d7a9426364edeed17c99f35'
export const mapcnEntries = [
  {
    id: 'map',
    title: 'Map',
    description: 'Compose a map with markers, controls, popups and geographic layers.',
  },
  {
    id: 'analytics-map',
    title: 'Analytics Map',
    description: 'Explore visit activity, traffic sources and device breakdowns.',
  },
  {
    id: 'choropleth',
    title: 'Choropleth',
    description: 'Shade countries by a value and inspect them on the map.',
  },
  {
    id: 'analytics-card',
    title: 'Analytics Card',
    description: 'Show a headline metric and where visitors are located.',
  },
  {
    id: 'delivery-tracker',
    title: 'Delivery Tracker',
    description: 'See the courier, route progress and delivery details.',
  },
  {
    id: 'uptime-monitor',
    title: 'Uptime Monitor',
    description: 'Inspect the health and latency of edge locations.',
  },
  {
    id: 'heatmap',
    title: 'Heatmap',
    description: 'Explore earthquake density and magnitude on a globe.',
  },
  {
    id: 'community-globe',
    title: 'Community Globe',
    description: 'Find members and explore their locations by region.',
  },
  {
    id: 'logistics-network',
    title: 'Logistics Network',
    description: 'Filter the network by mode, status and region.',
  },
  {
    id: 'store-locator',
    title: 'Store Locator',
    description: 'Search for stores, then select a result to center the map.',
  },
] as const

export const Example = Schema.Literals(['home', ...mapcnEntries.map(({ id }) => id)])
export type Example = typeof Example.Type
