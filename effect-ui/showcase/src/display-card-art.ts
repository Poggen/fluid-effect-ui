/* @license Derived from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { accentPresets } from './accent-presets'
export const CARD_BANNER =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='320' height='180'%3E%3Cdefs%3E%3CradialGradient id='a' cx='12%25' cy='16%25' r='70%25'%3E%3Cstop offset='0%25' stop-color='%236B97FF' stop-opacity='0.9'/%3E%3Cstop offset='100%25' stop-color='%236B97FF' stop-opacity='0'/%3E%3C/radialGradient%3E%3CradialGradient id='b' cx='90%25' cy='12%25' r='65%25'%3E%3Cstop offset='0%25' stop-color='%236B97FF' stop-opacity='0.45'/%3E%3Cstop offset='100%25' stop-color='%236B97FF' stop-opacity='0'/%3E%3C/radialGradient%3E%3CradialGradient id='c' cx='82%25' cy='94%25' r='75%25'%3E%3Cstop offset='0%25' stop-color='%236B97FF' stop-opacity='0.8'/%3E%3Cstop offset='100%25' stop-color='%236B97FF' stop-opacity='0'/%3E%3C/radialGradient%3E%3CradialGradient id='d' cx='24%25' cy='90%25' r='68%25'%3E%3Cstop offset='0%25' stop-color='%236B97FF' stop-opacity='0.55'/%3E%3Cstop offset='100%25' stop-color='%236B97FF' stop-opacity='0'/%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='320' height='180' fill='%23ffffff'/%3E%3Crect width='320' height='180' fill='%236B97FF' fill-opacity='0.2'/%3E%3Crect width='320' height='180' fill='url(%23a)'/%3E%3Crect width='320' height='180' fill='url(%23b)'/%3E%3Crect width='320' height='180' fill='url(%23c)'/%3E%3Crect width='320' height='180' fill='url(%23d)'/%3E%3C/svg%3E"

// Logo → the same clarity-blue monochrome mesh at 40×40; a denser base tint
// reads as a solid brand tile.
export const CARD_THUMB =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'%3E%3Cdefs%3E%3CradialGradient id='a' cx='20%25' cy='18%25' r='80%25'%3E%3Cstop offset='0%25' stop-color='%236B97FF' stop-opacity='0.95'/%3E%3Cstop offset='100%25' stop-color='%236B97FF' stop-opacity='0'/%3E%3C/radialGradient%3E%3CradialGradient id='b' cx='86%25' cy='14%25' r='75%25'%3E%3Cstop offset='0%25' stop-color='%236B97FF' stop-opacity='0.5'/%3E%3Cstop offset='100%25' stop-color='%236B97FF' stop-opacity='0'/%3E%3C/radialGradient%3E%3CradialGradient id='c' cx='72%25' cy='94%25' r='85%25'%3E%3Cstop offset='0%25' stop-color='%236B97FF' stop-opacity='0.85'/%3E%3Cstop offset='100%25' stop-color='%236B97FF' stop-opacity='0'/%3E%3C/radialGradient%3E%3C/defs%3E%3Crect width='40' height='40' fill='%23ffffff'/%3E%3Crect width='40' height='40' fill='%236B97FF' fill-opacity='0.35'/%3E%3Crect width='40' height='40' fill='url(%23a)'/%3E%3Crect width='40' height='40' fill='url(%23b)'/%3E%3Crect width='40' height='40' fill='url(%23c)'/%3E%3C/svg%3E"

export const CARD_DEMO_ITEMS = [
  {
    title: 'Fluid motion',
    description: 'Spring-tuned transitions calibrated across three tiers',
    icon: 'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
  },
  {
    title: 'Accessible by default',
    description: 'Focus-visible rings and ARIA roles in every part',
    icon: 'M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z',
  },
  {
    title: 'Yours to theme',
    description: 'Swap radius, icons, and primitive at runtime',
    icon: 'M12 3a9 9 0 1 0 0 18h1.5a2.5 2.5 0 0 0 1.7-4.3 1 1 0 0 1 .7-1.7H18a3 3 0 0 0 3-3 9 9 0 0 0-9-9zM7.5 10h.01M10 6.5h.01M15 6.5h.01M17.5 10h.01',
  },
  {
    title: 'Dark mode ready',
    description: 'Tokens adapt to light and dark automatically',
    icon: 'M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13z',
  },
  {
    title: 'Fluid hover',
    description: 'A magnetic highlight previews where a click lands',
    icon: 'M21 21l-4.3-4.3m2.3-5.7a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  },
  {
    title: 'Drop-in registry',
    description: 'Install any component with one shadcn command',
    icon: 'M9 18h6m-6 3h6M8 15a7 7 0 1 1 8 0l-.9 1.5H9Z',
  },
]

export function tintCardArt(uri: string, accent: string, theme: 'system' | 'dark' | 'light') {
  const preset = accentPresets.find((option) => option.value === accent)
  const color = /^#[0-9a-f]{6}$/iu.test(accent)
    ? accent
    : theme === 'dark'
      ? preset?.dark
      : preset?.light
  return uri.replaceAll('%236B97FF', '%23' + (color ?? '#6B97FF').slice(1))
}
