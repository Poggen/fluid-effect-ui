/* @license Derived from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import type { Html } from '@effect/ui/html'

/**
 * Content for the Sidebar doc page's examples — one fictional AI product,
 * shown doing a different job in each section.
 *
 * Deliberately not in `app/components/demo-data.ts`: that file is shared with
 * the home bento and the /compare originals, which render the same copy
 * side by side to keep the comparison honest. This content is only ever a
 * sidebar, so it lives next to the page that draws it.
 *
 * The spread across sections is the point — an assistant's thread list, an
 * agent roster, retrieval sources and eval runs all want different parts of
 * the component, and a nav of Home / Inbox / Calendar shows none of it.
 */

export const AI_WORKSPACE = 'Aurora AI'

/** Top-level product nav — the layout and collapse examples. Every row owns
 *  a sub-tree, so those examples show the shape of a real tree rather than a
 *  flat list; only the first is open, or five expanded rows would outrun the
 *  frame. Level-2 rows carry the counts, since a parent row spends its
 *  trailing slot on the chevron. */
export const AI_NAV: readonly {
  icon: string
  label: string
  children: readonly { label: string; badge?: string }[]
}[] = [
  {
    icon: 'message-circle',
    label: 'Chat',
    children: [
      { label: 'Q3 board deck', badge: '12' },
      { label: 'Postgres 16 plan', badge: '4' },
      { label: 'Onboarding emails' },
    ],
  },
  {
    icon: 'brain',
    label: 'Agents',
    children: [
      { label: 'Support triage', badge: '18' },
      { label: 'Release notes' },
      { label: 'SQL analyst' },
    ],
  },
  {
    icon: 'square-library',
    label: 'Knowledge',
    children: [
      { label: 'Product docs', badge: '1.2k' },
      { label: 'Support macros' },
      { label: 'API reference' },
    ],
  },
  {
    icon: 'play',
    label: 'Runs',
    children: [
      { label: 'In progress', badge: '3' },
      { label: 'Completed' },
      { label: 'Failed', badge: '1' },
    ],
  },
  {
    icon: 'check',
    label: 'Evals',
    children: [
      { label: 'Refusal suite', badge: '98%' },
      { label: 'Retrieval recall', badge: '91%' },
      { label: 'Jailbreak probes' },
    ],
  },
]

/** Level 1 rows that own a level 2 sub-tree — the nesting example.
 *  Two branches so more than one can be open at once. */
/** The nesting example: Aurora AI's wiki, Notion-style. Three sections in
 *  three states — Private folded to its label, Shared open with its
 *  branches closed, Recent open down to level 2. */
export const WIKI_PRIVATE: readonly {
  icon: string
  label: string
  children: readonly { icon: string; label: string }[]
}[] = [
  {
    icon: 'pencil',
    label: 'Drafts',
    children: [
      { icon: 'star', label: 'Onboarding revamp' },
      { icon: 'search', label: 'Competitor teardown' },
    ],
  },
  {
    icon: 'calendar',
    label: 'Weekly notes',
    children: [
      { icon: 'clock', label: 'Week 35 — planning' },
      { icon: 'mail', label: 'Week 34 — retro' },
    ],
  },
]

export const WIKI_SHARED: readonly {
  icon: string
  label: string
  children: readonly { icon: string; label: string }[]
}[] = [
  {
    icon: 'brain',
    label: 'Engineering',
    children: [
      { icon: 'link', label: 'API guidelines' },
      { icon: 'play', label: 'Release process' },
    ],
  },
  {
    icon: 'globe',
    label: 'Product hub',
    children: [
      { icon: 'message-circle', label: 'Customer interviews' },
      { icon: 'star', label: 'Roadmap' },
    ],
  },
]

/** Recents grouped by day — pages the visitor was just on, echoing entries
 *  from the trees above the way a real wiki's recents do. Both branches
 *  render open so the example leads with a fully expanded tree. */
export const WIKI_RECENT: readonly {
  icon: string
  label: string
  children: readonly { icon: string; label: string }[]
}[] = [
  {
    icon: 'clock',
    label: 'Today',
    children: [
      { icon: 'star', label: 'Onboarding revamp' },
      { icon: 'link', label: 'API guidelines' },
    ],
  },
  {
    icon: 'calendar',
    label: 'Yesterday',
    children: [
      { icon: 'message-circle', label: 'Customer interviews' },
      { icon: 'play', label: 'Release process' },
    ],
  },
]

/** Assistant threads for the status-dot treatment: `active` is the one
 *  streaming a reply, `unread` finished while you were away, `idle` is
 *  everything else. Every thread carries a badge — they count turns. */
export const AI_THREADS: readonly {
  label: string
  status: 'active' | 'unread' | 'idle'
  badge: string
}[] = [
  { label: 'Summarise the Q3 board deck', status: 'active', badge: '12' },
  { label: 'Migration plan for Postgres 16', status: 'unread', badge: '4' },
  { label: 'Why does retrieval miss the changelog?', status: 'idle', badge: '6' },
  { label: 'Rewrite the onboarding emails', status: 'idle', badge: '8' },
  { label: 'Debug the eval harness timeout', status: 'unread', badge: '9' },
  { label: 'Draft the launch announcement', status: 'idle', badge: '5' },
  { label: 'Compare embedding models', status: 'idle', badge: '3' },
]

export const AI_CALLOUT = {
  title: 'Aurora 2 is here',
  media: 'Longer context, faster agents',
  icon: 'See what changed',
} as const

export const SIDEBAR_PROJECT_THREADS = {
  'fluid-functionalism': [
    { label: 'Sidebar component height in demo', status: 'unread' },
    { label: 'Sidebar component creation', status: 'idle' },
    { label: 'Dark mode token audit', status: 'unread' },
    { label: 'Scrollbar fade regression', status: 'idle' },
    { label: 'Registry deploy pipeline', status: 'unread' },
  ],
  'portfolio-site': [
    { label: 'Hero interaction polish', status: 'idle' },
    { label: 'Review project thumbnails', status: 'unread' },
    { label: 'Audit mobile layout', status: 'idle' },
  ],
} as const

const glyphs: Readonly<Record<string, string>> = {
  'message-circle':
    'M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z',
  brain:
    'M12 18V5m0 13a3 3 0 1 0 6-1 3 3 0 0 0 2-5 4 4 0 0 0-1-6 3 3 0 0 0-7-1m0 13a3 3 0 1 1-6-1 3 3 0 0 1-2-5 4 4 0 0 1 1-6 3 3 0 0 1 7-1',
  'square-library': 'M4 4h16v16H4zM8 8v8m4-8v8m4-8v8',
  'panel-left': 'M3 4h18v16H3zM9 4v16',
  play: 'm8 5 12 7-12 7Z',
  check: 'm5 12 5 5L20 7',
  star: 'm12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9Z',
  search: 'M21 21l-4.3-4.3m2.3-5.7a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
  calendar: 'M4 6h16v14H4zm0 4h16M8 3v5m8-5v5',
  clock: 'M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  mail: 'M3 5h18v14H3zm0 1 9 7 9-7',
  globe: 'M3 12h18m0 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-9c-4 5-4 13 0 18m0-18c4 5 4 13 0 18',
  pencil: 'm13 6 5 5M4 20l5-1L20 8l-4-4L5 15Z',
  link: 'M10 14l4-4m-6 5-2 2a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0m4 6a3 3 0 0 0 4 0l4-4a3 3 0 0 0-4-4l-2 2',
  branch: 'M6 5v6a4 4 0 0 0 4 4h8m-4-4 4 4-4 4',
  plus: 'M12 5v14M5 12h14',
  sliders: 'M4 7h16M4 12h16M4 17h16M8 5v4m8 1v4m-6 1v4',
  more: 'M4 12h.01m8 0h.01m8 0h.01',
  'more-vertical': 'M12 5h.01m0 7h.01m0 7h.01',
  settings:
    'M12 8v-4m0 16v-4m4-4h4M4 12h4m7-3 3-3M6 18l3-3m6 0 3 3M6 6l3 3m7 3a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
}

export function sidebarIcon<Msg>(h: Html.H<Msg>, name: string) {
  return h.svg
    .attrs({
      viewBox: '0 0 24 24',
      width: '16',
      height: '16',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.5',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    })
    .class('shrink-0')
    .children(h.path.attr('d', glyphs[name] ?? glyphs.star))
}
