/* @license Derived from Fluid Functionalism 1f716642. MIT, copyright 2026 Micka Touillaud. */
import type {
  DataTableColumn,
  DataTableRow,
  DataTableValue,
} from '@effect-ui-visuals/fluid/data-table'
import { dataTablePlayground } from './table-playground-data'

type Value = typeof DataTableValue.Type
type Source = Readonly<{ id: string }> & Readonly<Record<string, Value>>
const rows = (source: readonly Source[]): readonly DataTableRow[] =>
  source.map(({ id, ...values }) => ({ id, values }))
interface File {
  readonly id: string
  readonly name: string
  readonly kind: string
  readonly size: number
  readonly modified: string
  readonly children?: readonly File[]
}
const size = (file: File): number =>
  file.children ? file.children.reduce((total, child) => total + size(child), 0) : file.size
function fileRows(files: readonly File[], parentId?: string): readonly DataTableRow[] {
  return files.flatMap((file) => [
    {
      id: file.id,
      ...(parentId ? { parentId } : {}),
      values: { name: file.name, kind: file.kind, size: size(file), modified: file.modified },
    },
    ...(file.children ? fileRows(file.children, file.id) : []),
  ])
}
const MEMBERS = [
  {
    id: '1',
    name: 'Ada Brooks',
    email: 'ada@acme.co',
    role: 'Owner',
    status: 'Active',
    lastActive: '2026-11-08',
  },
  {
    id: '2',
    name: 'Kenji Mori',
    email: 'kenji@acme.co',
    role: 'Admin',
    status: 'Active',
    lastActive: '2026-11-07',
  },
  {
    id: '3',
    name: 'Lena Fischer',
    email: 'lena@acme.co',
    role: 'Editor',
    status: 'Active',
    lastActive: '2026-11-08',
  },
  {
    id: '4',
    name: 'Omar Haddad',
    email: 'omar@acme.co',
    role: 'Editor',
    status: 'Invited',
    lastActive: '2026-10-30',
  },
  {
    id: '5',
    name: 'Priya Nair',
    email: 'priya@acme.co',
    role: 'Viewer',
    status: 'Active',
    lastActive: '2026-11-05',
  },
  {
    id: '6',
    name: 'Tomás Ruiz',
    email: 'tomas@acme.co',
    role: 'Editor',
    status: 'Suspended',
    lastActive: '2026-09-14',
  },
  {
    id: '7',
    name: 'Mia Laurent',
    email: 'mia@acme.co',
    role: 'Viewer',
    status: 'Active',
    lastActive: '2026-11-02',
  },
  {
    id: '8',
    name: 'Sam Okafor',
    email: 'sam@acme.co',
    role: 'Admin',
    status: 'Active',
    lastActive: '2026-11-06',
  },
  {
    id: '9',
    name: 'Yara Haddad',
    email: 'yara@acme.co',
    role: 'Viewer',
    status: 'Invited',
    lastActive: '2026-10-28',
  },
  {
    id: '10',
    name: 'Felix Berg',
    email: 'felix@acme.co',
    role: 'Editor',
    status: 'Active',
    lastActive: '2026-11-01',
  },
  {
    id: '11',
    name: 'Ines Costa',
    email: 'ines@acme.co',
    role: 'Viewer',
    status: 'Active',
    lastActive: '2026-10-25',
  },
  {
    id: '12',
    name: 'Leo Varga',
    email: 'leo@acme.co',
    role: 'Editor',
    status: 'Active',
    lastActive: '2026-11-04',
  },
] as const
const TASKS = [
  {
    id: 't1',
    title: 'Draft the onboarding checklist',
    status: 'In progress',
    estimate: 3,
    due: '2026-11-12',
    labels: ['Docs'],
    link: 'acme.co/specs/onboarding',
  },
  {
    id: 't2',
    title: 'Fix the date picker on Safari',
    status: 'Todo',
    estimate: 2,
    due: '2026-11-10',
    labels: ['Bug', 'Web'],
    link: 'acme.co/issues/412',
  },
  {
    id: 't3',
    title: 'Ship dark mode for the billing page and the invoices it lists',
    status: 'Review',
    estimate: 5,
    due: '2026-11-14',
    labels: ['Design'],
    link: 'acme.co/specs/billing-dark',
  },
  {
    id: 't4',
    title: 'Interview 5 customers about exports',
    status: 'Todo',
    estimate: 8,
    due: '2026-11-21',
    labels: ['Research'],
    link: 'acme.co/research/exports',
  },
  {
    id: 't5',
    title: 'Rename workspaces to teams',
    status: 'Done',
    estimate: 1,
    due: '2026-11-03',
    labels: ['Web'],
    link: 'acme.co/issues/398',
  },
  {
    id: 't6',
    title: 'Rate-limit the public API',
    status: 'In progress',
    estimate: 5,
    due: '2026-11-18',
    labels: ['API'],
    link: 'acme.co/issues/405',
  },
] as const
const FILES = [
  {
    id: 'brand',
    name: 'Brand',
    kind: 'Folder',
    size: 0,
    modified: '2026-11-06',
    children: [
      { id: 'brand/logo', name: 'logo.svg', kind: 'SVG', size: 12, modified: '2026-10-02' },
      {
        id: 'brand/guide',
        name: 'guidelines.pdf',
        kind: 'PDF',
        size: 4300,
        modified: '2026-11-06',
      },
      {
        id: 'brand/type',
        name: 'Type',
        kind: 'Folder',
        size: 0,
        modified: '2026-09-18',
        children: [
          {
            id: 'brand/type/inter',
            name: 'Inter.var.woff2',
            kind: 'Font',
            size: 336,
            modified: '2026-09-18',
          },
          {
            id: 'brand/type/mono',
            name: 'Mono.woff2',
            kind: 'Font',
            size: 98,
            modified: '2026-09-18',
          },
        ],
      },
    ],
  },
  {
    id: 'product',
    name: 'Product',
    kind: 'Folder',
    size: 0,
    modified: '2026-11-08',
    children: [
      {
        id: 'product/roadmap',
        name: 'roadmap.md',
        kind: 'Markdown',
        size: 18,
        modified: '2026-11-08',
      },
      {
        id: 'product/research',
        name: 'interviews.csv',
        kind: 'CSV',
        size: 640,
        modified: '2026-11-01',
      },
    ],
  },
  { id: 'readme', name: 'README.md', kind: 'Markdown', size: 6, modified: '2026-08-21' },
  { id: 'deck', name: 'pitch.key', kind: 'Keynote', size: 52800, modified: '2026-10-12' },
] as const
const ENTRIES = [
  {
    id: 'e1',
    kind: 'New',
    title: 'Data tables',
    date: '2026-11-08',
    summary:
      'Sort, search, resize and reorder columns, select rows with spreadsheet keys, edit cells in place, and open rows into their sub-rows.',
  },
  {
    id: 'e2',
    kind: 'Updated',
    title: 'Breadcrumb menus',
    date: '2026-11-07',
    summary:
      'Collapsed crumbs open on hover as well as on click, and the menu keeps focus where it was.',
  },
  {
    id: 'e3',
    kind: 'Fixed',
    title: 'Calendar in Safari',
    date: '2026-11-04',
    summary:
      'A range picked across two months no longer jumps back to the first month when the second click lands.',
  },
  {
    id: 'e4',
    kind: 'New',
    title: 'Field and text inputs',
    date: '2026-11-04',
    summary:
      'Labels, help text and errors compose into one accessible field, around an input that mirrors the Select trigger.',
  },
  {
    id: 'e5',
    kind: 'Updated',
    title: 'Sharp corners',
    date: '2026-11-02',
    summary: 'A third shape setting, 1px corners on every surface, joins rounded and pill.',
  },
] as const
const INVOICES = [
  {
    id: 'INV-1042',
    customer: 'Northwind Labs',
    status: 'Overdue',
    amount: 4800,
    due: '2026-10-28',
  },
  { id: 'INV-1043', customer: 'Halden Studio', status: 'Open', amount: 540, due: '2026-11-20' },
  { id: 'INV-1044', customer: 'Brightside', status: 'Paid', amount: 1260, due: '2026-11-02' },
  { id: 'INV-1045', customer: 'Costa & Sons', status: 'Draft', amount: 90, due: '2026-12-01' },
  { id: 'INV-1046', customer: 'Varga Systems', status: 'Open', amount: 10400, due: '2026-11-25' },
  { id: 'INV-1047', customer: 'Okafor Health', status: 'Overdue', amount: 810, due: '2026-11-05' },
  { id: 'INV-1048', customer: 'Northwind Labs', status: 'Paid', amount: 4800, due: '2026-09-28' },
  { id: 'INV-1049', customer: 'Brightside', status: 'Open', amount: 1260, due: '2026-12-02' },
] as const
const ACCOUNTS = [
  {
    id: 'a1',
    company: 'Northwind Labs',
    contact: 'Ada Brooks',
    email: 'ada@northwind.io',
    plan: 'Scale',
    seats: 120,
    mrr: 4800,
    renewal: '2027-01-14',
    country: 'Germany',
    owner: 'Kenji',
  },
  {
    id: 'a2',
    company: 'Halden Studio',
    contact: 'Omar Haddad',
    email: 'omar@halden.studio',
    plan: 'Team',
    seats: 18,
    mrr: 540,
    renewal: '2026-12-02',
    country: 'Norway',
    owner: 'Lena',
  },
  {
    id: 'a3',
    company: 'Brightside',
    contact: 'Priya Nair',
    email: 'priya@brightside.co',
    plan: 'Team',
    seats: 42,
    mrr: 1260,
    renewal: '2027-03-20',
    country: 'India',
    owner: 'Kenji',
  },
  {
    id: 'a4',
    company: 'Costa & Sons',
    contact: 'Ines Costa',
    email: 'ines@costa.pt',
    plan: 'Free',
    seats: 3,
    mrr: 0,
    renewal: '2026-11-30',
    country: 'Portugal',
    owner: 'Sam',
  },
  {
    id: 'a5',
    company: 'Varga Systems',
    contact: 'Leo Varga',
    email: 'leo@varga.systems',
    plan: 'Scale',
    seats: 260,
    mrr: 10400,
    renewal: '2027-06-01',
    country: 'Hungary',
    owner: 'Lena',
  },
  {
    id: 'a6',
    company: 'Okafor Health',
    contact: 'Sam Okafor',
    email: 'sam@okafor.health',
    plan: 'Team',
    seats: 27,
    mrr: 810,
    renewal: '2027-02-11',
    country: 'Nigeria',
    owner: 'Sam',
  },
] as const
const STEPS = [
  { id: '1', step: 'Freeze the release branch', owner: 'Kenji', when: 'Mon' },
  { id: '2', step: 'Run the migration on staging', owner: 'Lena', when: 'Mon' },
  { id: '3', step: 'Write the changelog', owner: 'Ada', when: 'Tue' },
  { id: '4', step: 'Record the demo video', owner: 'Omar', when: 'Tue' },
  { id: '5', step: 'Email the beta group', owner: 'Priya', when: 'Wed' },
  { id: '6', step: 'Flip the feature flag', owner: 'Kenji', when: 'Thu' },
  { id: '7', step: 'Post the announcement', owner: 'Ada', when: 'Thu' },
] as const
const PAYMENTS = [
  { id: 'm5gr84i9', status: 'success', email: 'ken99@example.com', amount: 316 },
  { id: '3u1reuv4', status: 'success', email: 'abe45@example.com', amount: 242 },
  { id: 'derv1ws0', status: 'processing', email: 'monserrat44@example.com', amount: 837 },
  { id: '5kma53ae', status: 'success', email: 'silas22@example.com', amount: 874 },
  { id: 'bhqecj4p', status: 'failed', email: 'carmella@example.com', amount: 721 },
  { id: 'p0r8xk2d', status: 'pending', email: 'nadia.r@example.com', amount: 129 },
  { id: 'w7t2lq9z', status: 'success', email: 'omar.f@example.com', amount: 560 },
  { id: 'c4n6vb1y', status: 'processing', email: 'lea.m@example.com', amount: 98 },
  { id: 'h2j8sd5k', status: 'failed', email: 'theo@example.com', amount: 415 },
  { id: 'q9z3mf7w', status: 'success', email: 'ines.b@example.com', amount: 1290 },
  { id: 'x1c5gt8r', status: 'pending', email: 'yuki@example.com', amount: 64 },
  { id: 'k6v2pn4e', status: 'success', email: 'arjun.k@example.com', amount: 705 },
] as const

const options = (...values: string[]) => values.map((value) => ({ value, label: value }))
const role = { Owner: 'amber', Admin: 'blue', Editor: 'green', Viewer: 'gray' } as const
const status = { Active: 'green', Invited: 'blue', Suspended: 'red' } as const
const members: readonly DataTableColumn[] = [
  { id: 'name', header: 'Name', width: 140, hideable: false, filter: 'text' },
  { id: 'email', header: 'Email', width: 150, filter: 'text' },
  {
    id: 'role',
    header: 'Role',
    width: 112,
    filter: 'options',
    options: options(...Object.keys(role)),
    badges: role,
  },
  {
    id: 'status',
    header: 'Status',
    width: 112,
    filter: 'options',
    options: options(...Object.keys(status)),
    badges: status,
  },
  { id: 'lastActive', header: 'Last active', width: 112, filter: 'date', display: 'day' },
]
const teamWidths: Readonly<Record<string, number>> = {
  name: 106,
  email: 76,
  role: 69,
  status: 82,
  lastActive: 109,
}
const teamColumns = members.map((column) => ({
  ...column,
  width: teamWidths[column.id] ?? column.width ?? 109,
}))

const invoices: readonly DataTableColumn[] = [
  { id: 'id', header: 'Invoice', width: 88, filter: false },
  { id: 'customer', header: 'Customer', width: 103, filter: 'text' },
  {
    id: 'status',
    header: 'Status',
    width: 82,
    filter: 'options',
    options: options('Paid', 'Open', 'Overdue', 'Draft'),
    badges: { Paid: 'green', Open: 'blue', Overdue: 'red', Draft: 'gray' },
  },
  { id: 'amount', header: 'Amount', width: 90, filter: 'number', display: 'euros' },
  { id: 'due', header: 'Due', width: 100, filter: 'date', display: 'day' },
]
const tasks: readonly DataTableColumn[] = [
  { id: 'title', header: 'Task', width: 224, editor: { type: 'text' } },
  {
    id: 'status',
    header: 'Status',
    width: 112,
    editor: {
      type: 'select',
      options: [
        { value: 'Todo', color: 'gray' },
        { value: 'In progress', color: 'blue' },
        { value: 'Review', color: 'amber' },
        { value: 'Done', color: 'green' },
      ],
    },
  },
  {
    id: 'estimate',
    header: 'Points',
    width: 80,
    editor: { type: 'number', options: [1, 2, 3, 5, 8, 13] },
  },
  { id: 'due', header: 'Due', width: 112, editor: { type: 'date' }, display: 'day' },
  {
    id: 'labels',
    header: 'Labels',
    width: 224,
    sortable: false,
    editor: {
      type: 'tags',
      options: ['API', 'Bug', 'Design', 'Docs', 'Research', 'Web'],
      creatable: true,
    },
  },
  { id: 'link', header: 'Spec', width: 208, editor: { type: 'text', link: true } },
]
const accounts: readonly DataTableColumn[] = [
  { id: 'company', header: 'Company', width: 144, pin: 'left', hideable: false },
  { id: 'contact', header: 'Contact', width: 112 },
  { id: 'email', header: 'Email', width: 176 },
  {
    id: 'plan',
    header: 'Plan',
    width: 100,
    badges: { Starter: 'gray', Pro: 'blue', Enterprise: 'amber' },
  },
  { id: 'seats', header: 'Seats', width: 75 },
  { id: 'mrr', header: 'MRR', width: 80, display: 'euros' },
  { id: 'renewal', header: 'Renews', width: 100, display: 'day' },
  { id: 'country', header: 'Country', width: 96 },
  { id: 'owner', header: 'Owner', width: 100 },
]
const files: readonly DataTableColumn[] = [
  { id: 'name', header: 'Name', width: 230 },
  { id: 'kind', header: 'Kind', width: 106 },
  { id: 'size', header: 'Size', width: 96, display: 'kilobytes' },
  { id: 'modified', header: 'Modified', width: 104, display: 'day' },
]
const changelog: readonly DataTableColumn[] = [
  {
    id: 'kind',
    header: 'Kind',
    width: 86,
    badges: { New: 'blue', Updated: 'amber', Fixed: 'red' },
  },
  { id: 'title', header: 'Title', width: 158 },
  { id: 'summary', header: 'Summary', width: 256, lines: 'wrap' },
  { id: 'date', header: 'Date', width: 96, display: 'day' },
]
const steps: readonly DataTableColumn[] = [
  { id: 'step', header: 'Step', width: 300, sortable: false },
  { id: 'owner', header: 'Owner', width: 100, sortable: false },
  { id: 'when', header: 'When', width: 82, sortable: false },
]
const paymentColumns: readonly DataTableColumn[] = [
  { id: 'email', header: 'Email', width: 231 },
  { id: 'status', header: 'Status', width: 147 },
  { id: 'amount', header: 'Amount', width: 140, display: 'dollars' },
]
const orderedMembers = ['name', 'status', 'email', 'role', 'lastActive'].flatMap((id) =>
  members.filter((column) => column.id === id),
)
export const dataTableMembers = rows(MEMBERS)
export const dataTableViewsColumns = members.filter((column) => column.id !== 'email')
const keyboardGroups = [
  {
    title: 'Rows',
    where: 'On a row, or with the pointer over one',
    shortcuts: [
      { keys: [['↑'], ['↓']], does: 'The row above or below.' },
      { keys: [['Home'], ['End']], does: 'The first or the last row.' },
      { keys: [['↓']], does: 'From the search or a header: into the first row.' },
    ],
  },
  {
    title: 'Selection',
    where: 'With a selection column',
    shortcuts: [
      { keys: [['X'], ['Enter']], does: 'Selects or clears the row.' },
      {
        keys: [
          ['Shift', '↑'],
          ['Shift', '↓'],
        ],
        does: 'Grows or shrinks the selection from where it started.',
      },
      {
        keys: [['⌘', 'A']],
        does: 'Selects every row, on every page, with the pointer anywhere over the table.',
      },
      { keys: [['Space'], ['Enter']], does: "On the header's box: selects or clears every row." },
      { keys: [['Esc']], does: 'Clears the selection.' },
      { keys: [['⌘', 'K']], does: "Opens the selection's actions." },
    ],
  },
  {
    title: 'Sub-rows',
    where: 'On a row that opens',
    shortcuts: [
      { keys: [['→']], does: 'Opens the row, then steps into it.' },
      { keys: [['←']], does: 'Closes the row, or steps back to its parent.' },
      {
        keys: [['Enter'], ['Space']],
        does: 'Opens and closes it, where rows neither select nor click.',
      },
    ],
  },
  {
    title: 'Editing',
    where: 'In an editable cell',
    shortcuts: [
      { keys: [['Enter'], ['Esc']], does: 'Leaves the field and keeps what you typed.' },
      { keys: [['F2']], does: 'Edits a link.' },
      { keys: [['⌘', 'Z']], does: 'Takes back the last change.' },
      { keys: [['⇧', '⌘', 'Z']], does: 'Brings it back.' },
    ],
  },
  {
    title: 'Moving rows',
    where: 'With row reordering',
    shortcuts: [
      {
        keys: [
          ['Alt', '↑'],
          ['Alt', '↓'],
        ],
        does: 'Moves the selected rows a place, else the row under the pointer or holding focus.',
      },
      { keys: [['Esc']], does: 'During a drag: puts the row back.' },
    ],
  },
  {
    title: 'Columns',
    where: 'On a header',
    shortcuts: [
      {
        keys: [
          ['Alt', '←'],
          ['Alt', '→'],
        ],
        does: 'Moves the column.',
      },
      { keys: [['←'], ['→']], does: "On a column's edge: steps its width by 16px." },
    ],
  },
]
const keyboardRows: readonly DataTableRow[] = keyboardGroups.flatMap((group) => [
  { id: group.title, values: { keys: group.title, does: group.where } },
  ...group.shortcuts.map((shortcut, index) => ({
    id: group.title + '/' + index,
    parentId: group.title,
    values: {
      keys: shortcut.keys.flatMap((combo, i) => (i === 0 ? combo : ['/', ...combo])),
      does: shortcut.does,
    },
  })),
])
export const keyboardGroupsExpanded = keyboardGroups.map(({ title }) => title)
const keyboard: readonly DataTableColumn[] = [
  {
    id: 'keys',
    header: 'Keys',
    width: 208,
    filter: false,
    sortable: false,
    lines: 'wrap',
    display: 'keys',
  },
  { id: 'does', header: 'What it does', width: 400, filter: false, sortable: false, lines: 'wrap' },
]
export const dataTableFixtures = {
  playground: dataTablePlayground,
  gallery: dataTablePlayground,
  selection: { label: 'Team', columns: teamColumns, rows: dataTableMembers },
  filters: {
    label: 'Invoices',
    columns: invoices,
    rows: rows(INVOICES).map((row) => ({ ...row, values: { ...row.values, id: row.id } })),
  },
  'saved-views': { label: 'People', columns: dataTableViewsColumns, rows: dataTableMembers },
  editable: { label: 'Tasks', columns: tasks, rows: rows(TASKS) },
  columns: { label: 'Members', columns: orderedMembers, rows: dataTableMembers.slice(0, 6) },
  frozen: { label: 'Accounts', columns: accounts, rows: rows(ACCOUNTS) },
  'reordering-rows': { label: 'Launch checklist', columns: steps, rows: rows(STEPS) },
  'sub-rows': { label: 'Files', columns: files, rows: fileRows(FILES) },
  'wrapped-text': { label: 'Changelog', columns: changelog, rows: rows(ENTRIES) },
  sorting: { label: 'Payments', columns: paymentColumns, rows: rows(PAYMENTS.slice(0, 5)) },
  search: { label: 'Payments', columns: paymentColumns, rows: rows(PAYMENTS.slice(0, 6)) },
  loading: { label: 'Payments', columns: paymentColumns, rows: rows(PAYMENTS.slice(0, 5)) },
  keyboard: { label: 'Keyboard', columns: keyboard, rows: keyboardRows },
} as const
export type DataTableVariant = keyof typeof dataTableFixtures
