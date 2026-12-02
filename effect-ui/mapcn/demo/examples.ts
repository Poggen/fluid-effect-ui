import type { Component } from 'effect/ui'
import type { Example } from '../catalog'
import type { MapPresentation } from '../src/map-options'

export type MapcnExample = Exclude<Example, 'home'>
export type Demo = Component.Mountable<typeof MapPresentation.Type, never, never>
export const loadMapcnDemo: Record<MapcnExample, () => Promise<Demo>> = {
  map: () => import('./map-example').then(({ MapExample }) => MapExample),
  'analytics-card': () =>
    import('../blocks/analytics-card').then(({ AnalyticsCard }) => AnalyticsCard),
  'analytics-map': () => import('../blocks/analytics-map').then(({ AnalyticsMap }) => AnalyticsMap),
  choropleth: () => import('../blocks/choropleth').then(({ Choropleth }) => Choropleth),
  'community-globe': () =>
    import('../blocks/community-globe').then(({ CommunityGlobe }) => CommunityGlobe),
  'delivery-tracker': () =>
    import('../blocks/delivery-tracker').then(({ DeliveryTracker }) => DeliveryTracker),
  heatmap: () => import('../blocks/heatmap').then(({ Heatmap }) => Heatmap),
  'logistics-network': () =>
    import('../blocks/logistics-network').then(({ LogisticsNetwork }) => LogisticsNetwork),
  'store-locator': () => import('../blocks/store-locator').then(({ StoreLocator }) => StoreLocator),
  'uptime-monitor': () =>
    import('../blocks/uptime-monitor').then(({ UptimeMonitor }) => UptimeMonitor),
}

export const mapcnComponentNames = {
  'analytics-card': 'AnalyticsCard',
  'analytics-map': 'AnalyticsMap',
  choropleth: 'Choropleth',
  'community-globe': 'CommunityGlobe',
  'delivery-tracker': 'DeliveryTracker',
  heatmap: 'Heatmap',
  'logistics-network': 'LogisticsNetwork',
  'store-locator': 'StoreLocator',
  'uptime-monitor': 'UptimeMonitor',
}
export const mapcnExampleCode = (name: MapcnExample) =>
  name === 'map'
    ? `import { Html } from 'effect/ui/html'\nimport { Schema } from 'effect'\nimport workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'\nimport { Map, MapControls, provideMap } from './vendor/effect-ui/mapcn/src'\n\nexport const OverviewMap = provideMap(Html.component({\n  name: 'OverviewMap', model: Schema.Void, message: Schema.Never,\n}).make({\n  init: () => undefined,\n  update: ($) => $.model,\n  view: (h) => Map(h, {\n    key: 'city', ariaLabel: 'Stockholm', center: [18.0686, 59.3293],\n    zoom: 12, workerUrl, className: 'h-96',\n    children: [MapControls(h, { key: 'controls' })],\n  }),\n}))`
    : `import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'\nimport { ${mapcnComponentNames[name]} } from './vendor/effect-ui/mapcn/blocks/${name}'\n\n${mapcnComponentNames[name]}(h, { key: '${name}', props: { workerUrl } })`
