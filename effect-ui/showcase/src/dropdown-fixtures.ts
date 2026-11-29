/* @license Adapted from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import type { Html } from '@effect/ui/html'

export const Folders = ['Inbox', 'Design', 'Engineering', 'Marketing', 'Archive']
export const Statuses = ['Open', 'In progress', 'In review', 'Blocked', 'Done', 'Archived']
export const Components = [
  'Accordion',
  'Badge',
  'Button',
  'Card',
  'CheckboxGroup',
  'ColorPicker',
  'Combobox',
  'Dialog',
  'Dropdown',
  'InputGroup',
  'RadioGroup',
  'Select',
  'Sidebar',
  'Slider',
  'Switch',
  'Table',
  'Tabs',
]
export const Labels = [
  'Bug',
  'Feature',
  'Docs',
  'Design',
  'Performance',
  'Accessibility',
  'Refactor',
  'Testing',
  'Infrastructure',
  'Security',
  'Good first issue',
  'Help wanted',
]
export const Languages = [
  'Auto detect',
  'Albanian (Albania)',
  'Arabic',
  'Bengali',
  'Chinese (Simplified)',
  'Chinese (Traditional)',
  'Czech',
  'Danish',
  'Dutch',
  'English (UK)',
  'English (US)',
  'Finnish',
  'French',
  'German',
  'Greek',
  'Hebrew',
  'Hindi',
  'Hungarian',
  'Indonesian',
  'Italian',
  'Japanese',
  'Korean',
  'Norwegian',
  'Polish',
  'Portuguese (Brazil)',
  'Portuguese (Portugal)',
  'Romanian',
  'Russian',
  'Spanish',
  'Swedish',
  'Thai',
  'Turkish',
  'Ukrainian',
  'Vietnamese',
]

export const Workspace = ['Teamspaces', 'Recents', 'Favorites', 'Shared', 'Private']
export const Account = ['Email', 'Notifications', 'Privacy']
export const AppearanceItems = ['General', 'Theme', 'Display']
export const Themes = ['System', 'Light', 'Dark']

const paths: Readonly<Record<string, string>> = {
  plus: 'M12 5v14M5 12h14',
  search: 'm21 21-5.2-5.2M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0Z',
  moon: 'M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z',
  link: 'M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2m2 6a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2',
  users:
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.9M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm4-3.9a4 4 0 0 1 0 7.8',
  image: 'M3 3h18v18H3zM3 15l4-4 8 8m-2-2 4-4 4 4M15 8h.01',
  home: 'm3 10 9-7 9 7v10h-7v-6h-4v6H3z',
  inbox: 'M4 4h16l2 9v7H2v-7zM2 13h5l2 3h6l2-3h5',
  calendar: 'M3 6h18v15H3zM3 10h18M8 3v5m8-5v5',
  star: 'm12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6Z',
  clock: 'M12 6v6l4 2M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0Z',
  settings:
    'M12 3v18M3 12h18M5.6 5.6l12.8 12.8m0-12.8L5.6 18.4m9.4-6.4a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
  'square-library': 'M3 3h18v18H3zM8 8v8m4-8v8m3-8 2 8',
  rocket: 'M21 3c0 8-3 12-8 14l-6-6c2-5 6-8 14-8ZM7 11H4l-2 5 7-2m4 3v3l5-2 1-7M14 9h.01',
  'message-circle': 'M21 11.5a9 9 0 0 1-9 9 9 9 0 0 1-4-1L3 21l1.5-5a9 9 0 1 1 16.5-4.5Z',
  Teamspaces:
    'M12 7v14M16 12h2M16 16h2M22 7.1v13.8a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V7.1a1 1 0 0 1 .6-.9l9-4a1 1 0 0 1 .8 0l9 4a1 1 0 0 1 .6.9ZM6 12h2m-2 4h2',
  Recents: 'M12 6v6l4 2M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0Z',
  Favorites: 'm12 2 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1 3-6Z',
  Shared:
    'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m20 0v-2a4 4 0 0 0-3-3.9M13 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm4-3.9a4 4 0 0 1 0 7.8',
  Private: 'M8 11V7a4 4 0 1 1 8 0v4M5 11h14v10H5z',
  Email: 'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm18 2-10 7L2 7',
  Notifications: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12a2 2 0 0 0 4 0',
  Privacy: 'M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z',
  Profile: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  Globe:
    'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0ZM2 12h20M12 2a15 15 0 0 1 0 20 15 15 0 0 1 0-20Z',
  General:
    'M12 3v18M3 12h18M5.6 5.6l12.8 12.8m0-12.8L5.6 18.4m9.4-6.4a3 3 0 1 0-6 0 3 3 0 0 0 6 0Z',
  Theme:
    'M12 22a10 10 0 1 1 0-20c4.5 0 9 3 9 7 0 3-2 4-4 4h-2c-2 0-3 2-2 4 1 3 0 5-1 5ZM7 9h.01M11 6h.01M15 6h.01M18 9h.01',
  Display: 'M3 4h18v13H3zm9 13v4m-4 0h8',
  'Move to': 'M3 6a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z',
  Share: 'M12 16V3m-5 5 5-5 5 5M4 13v7h16v-7',
  'Copy link':
    'M10 13a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2m2 6a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2',
  Rename: 'm15 5 4 4m-2-7 5 5-13 13H4v-5L17 2Z',
  Duplicate: 'M8 8h12v12H8zM16 4H4v12',
  Delete: 'M4 7h16m-2 0-1 14H7L6 7m4 0V4h4v3',
  Back: 'M20 12H4m7-7-7 7 7 7',
  Forward: 'M4 12h16m-7-7 7 7-7 7',
  Reload: 'M20 7V3m0 4h-4m4 2a8 8 0 1 0 1 7',
  System: 'M3 4h18v13H3zm9 13v4m-4 0h8',
  Light:
    'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5m-3 7a4 4 0 1 0-8 0 4 4 0 0 0 8 0Z',
  Dark: 'M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z',
  Create: 'M12 5v14M5 12h14',
  Chevron: 'm6 9 6 6 6-6',
}

export function overlayIcon<Msg>(h: Html.H<Msg>, name: string, size: number) {
  const path = paths[name]
  if (path === undefined) return undefined
  return h.svg
    .attrs({
      width: String(size),
      height: String(size),
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.5',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    })
    .class('shrink-0')
    .children(h.path.attr('d', path))
}
