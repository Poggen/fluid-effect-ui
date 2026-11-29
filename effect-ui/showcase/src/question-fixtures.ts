/* @license Documentation examples from Fluid Functionalism 1f716642. MIT. See ../../../fluid/NOTICE. */
import type { AskUserQuestion } from '@effect-ui-visuals/fluid/ask-user-questions'

export const multipleQuestions = [
  {
    id: 'role',
    title: "What's your role?",
    options: [
      { id: 'design', title: 'Designer', description: 'Visual / interaction' },
      { id: 'eng', title: 'Engineer', description: 'Frontend / backend' },
      { id: 'pm', title: 'PM', description: 'Product / program' },
      { id: 'research', title: 'Researcher', description: 'User / market research' },
    ],
  },
  {
    id: 'tools',
    title: 'Which tool do you use most?',
    options: [
      { id: 'figma', title: 'Figma', description: 'Design source of truth' },
      { id: 'vscode', title: 'VS Code', description: 'Code editor' },
      { id: 'linear', title: 'Linear', description: 'Issue tracker' },
      { id: 'notion', title: 'Notion', description: 'Docs and planning' },
    ],
  },
  {
    id: 'team',
    title: 'How big is your team?',
    options: [
      { id: 'solo', title: 'Just me', description: 'Solo founder or freelancer' },
      { id: 'small', title: '2–10', description: 'Small team or pod' },
      { id: 'mid', title: '11–50', description: 'A few cross-functional teams' },
      { id: 'large', title: '50+', description: 'Full org' },
    ],
  },
  {
    id: 'experience',
    title: 'How long have you been doing this?',
    options: [
      { id: 'lt1', title: 'Less than a year', description: 'Just getting started' },
      { id: '1to3', title: '1–3 years', description: 'Finding your rhythm' },
      { id: '3to7', title: '3–7 years', description: 'Comfortable in the craft' },
      { id: 'gt7', title: '7+ years', description: 'Seasoned' },
    ],
  },
] satisfies ReadonlyArray<AskUserQuestion>

export const multiSelectQuestions = [
  {
    id: 'features',
    title: 'Which features should we prioritize?',
    multiSelect: true,
    options: [
      { id: 'dm', title: 'Dark mode', description: 'System-aware theme switching' },
      { id: 'a11y', title: 'Accessibility', description: 'Screen-reader and keyboard support' },
      { id: 'perf', title: 'Performance', description: 'Faster initial load' },
      { id: 'i18n', title: 'Translations', description: 'Multi-language support' },
    ],
    nextLabel: 'Continue',
  },
  {
    id: 'platforms',
    title: 'Which platforms do you target?',
    multiSelect: true,
    options: [
      { id: 'web', title: 'Web', description: 'Desktop browsers' },
      { id: 'ios', title: 'iOS', description: 'iPhone and iPad' },
      { id: 'android', title: 'Android', description: 'Phones and tablets' },
      { id: 'desktop', title: 'Native desktop', description: 'macOS / Windows / Linux apps' },
    ],
  },
  {
    id: 'integrations',
    title: 'Which integrations matter most?',
    multiSelect: true,
    options: [
      { id: 'slack', title: 'Slack', description: 'Notifications and approvals' },
      { id: 'github', title: 'GitHub', description: 'PR and issue sync' },
      { id: 'linear', title: 'Linear', description: 'Two-way ticket linking' },
      { id: 'figma', title: 'Figma', description: 'Design hand-off' },
      { id: 'calendar', title: 'Calendar', description: 'Schedule-aware reminders' },
    ],
  },
] satisfies ReadonlyArray<AskUserQuestion>

export const otherQuestions = [
  {
    id: 'blocker',
    title: "What's blocking you most right now?",
    options: [
      { id: 'scope', title: 'Scope', description: 'Too much on the plate' },
      { id: 'review', title: 'Review', description: 'Waiting on feedback' },
      { id: 'infra', title: 'Infra', description: 'Tooling slows me down' },
    ],
    allowOther: true,
    otherPlaceholder: 'Describe in your own words…',
  },
  {
    id: 'improve',
    title: 'Which area needs the most improvement?',
    options: [
      { id: 'speed', title: 'Speed', description: 'Make the loop faster' },
      { id: 'clarity', title: 'Clarity', description: 'Sharpen what good looks like' },
      { id: 'alignment', title: 'Alignment', description: 'Get on the same page sooner' },
      { id: 'quality', title: 'Quality', description: 'Raise the craft bar' },
    ],
    allowOther: true,
  },
  {
    id: 'easier',
    title: 'What would make your week easier?',
    options: [
      { id: 'fewer', title: 'Fewer meetings', description: 'Reclaim deep work time' },
      { id: 'decisions', title: 'Faster decisions', description: 'Unblock without escalation' },
      { id: 'context', title: 'More context', description: 'Know the why upfront' },
    ],
    allowOther: true,
    otherPlaceholder: 'Anything else?',
  },
] satisfies ReadonlyArray<AskUserQuestion>

export const freeTextQuestions = [
  {
    id: 'name',
    title: 'What should we call your workspace?',
    freeText: true,
    freeTextMultiline: false,
    freeTextPlaceholder: 'e.g. Acme Design',
  },
  {
    id: 'goal',
    title: "Describe what you're hoping to build.",
    freeText: true,
    freeTextPlaceholder: 'A sentence or two is plenty…',
  },
  {
    id: 'feedback',
    title: "Anything else you'd like us to know?",
    freeText: true,
    skippable: false,
    nextLabel: 'Finish',
  },
] satisfies ReadonlyArray<AskUserQuestion>

export const skipQuestions = [
  {
    id: 'experience',
    title: 'How long have you been using the product?',
    options: [
      { id: 'new', title: 'Less than a week', description: 'Just getting started' },
      { id: 'mid', title: 'A few months', description: 'Comfortable with basics' },
      { id: 'long', title: 'Over a year', description: 'Power user' },
    ],
  },
  {
    id: 'frequency',
    title: 'How often do you use it?',
    options: [
      { id: 'daily', title: 'Daily', description: 'Part of my routine' },
      { id: 'weekly', title: 'A few times a week', description: 'When the work calls for it' },
      { id: 'monthly', title: 'A few times a month', description: 'Occasional use' },
      { id: 'rarely', title: 'Rarely', description: 'Once in a while' },
    ],
  },
  {
    id: 'recommend',
    title: 'Would you recommend it to a colleague?',
    options: [
      { id: 'yes', title: 'Yes', description: 'Already have' },
      { id: 'maybe', title: 'Maybe', description: 'Depends on the role' },
      { id: 'no', title: 'Not yet', description: 'Needs more polish first' },
    ],
  },
] satisfies ReadonlyArray<AskUserQuestion>

export const chipLeftQuestions = [
  {
    id: 'role',
    title: 'Pick your role',
    chipPosition: 'left',
    options: [
      { id: 'design', title: 'Designer', description: 'Prototyping flows' },
      { id: 'eng', title: 'Engineer', description: 'Shipping production UI' },
      { id: 'pm', title: 'PM', description: 'Aligning the team' },
    ],
  },
  {
    id: 'template',
    title: 'Which starting template fits your project?',
    chipPosition: 'left',
    layout: 'stacked',
    options: [
      {
        id: 'marketing',
        title: 'Marketing site',
        description:
          'Hero, features grid, pricing, footer. Best when you need to ship a story-driven page fast.',
      },
      {
        id: 'chat',
        title: 'AI chat app',
        description:
          'InputMessage, ThinkingSteps and message bubbles wired together. Ideal for assistants and copilots.',
      },
      {
        id: 'admin',
        title: 'Admin dashboard',
        description:
          'Sidebar shell, sortable tables, and form-heavy detail views. Built for back-office tools.',
      },
    ],
  },
  {
    id: 'frameworks',
    title: 'Where will you ship these components?',
    chipPosition: 'left',
    multiSelect: true,
    nextLabel: 'Continue',
    options: [
      { id: 'next', title: 'Next.js', description: 'App Router projects' },
      { id: 'remix', title: 'Remix', description: 'Full-stack apps' },
      { id: 'vite', title: 'Vite + React', description: 'SPAs and dashboards' },
      { id: 'astro', title: 'Astro', description: 'Content-first sites' },
    ],
  },
  {
    id: 'feedback',
    title: 'Anything else we should build?',
    chipPosition: 'left',
    options: [
      { id: 'data', title: 'Data table', description: 'Sortable, filterable rows' },
      { id: 'calendar', title: 'Calendar', description: 'Date picker and range' },
      { id: 'command', title: 'Command menu', description: 'Fast keyboard launcher' },
    ],
    allowOther: true,
    otherPlaceholder: 'Tell us in a few lines…',
  },
  {
    id: 'recommend',
    title: 'Would you recommend Fluid Functionalism?',
    chipPosition: 'left',
    skippable: false,
    options: [
      { id: 'yes', title: 'Yes', description: 'Already have' },
      { id: 'soon', title: 'Soon', description: 'Once it covers more ground' },
      { id: 'unsure', title: 'Not sure yet', description: 'Still evaluating' },
    ],
  },
] satisfies ReadonlyArray<AskUserQuestion>

export const galleryQuestions = [
  {
    id: 'role',
    title: 'How do you plan to use Fluid Functionalism?',
    options: [
      { id: 'design', title: 'Designer', description: 'Prototyping flows and pages' },
      { id: 'eng', title: 'Engineer', description: 'Shipping production UI' },
      { id: 'pm', title: 'PM', description: 'Aligning the team on patterns' },
      { id: 'founder', title: 'Founder', description: 'Bootstrapping a product' },
    ],
  },
  {
    id: 'shape',
    title: 'Which shape language fits your brand?',
    options: [
      { id: 'rounded', title: 'Rounded', description: 'Soft, familiar corners' },
      { id: 'pill', title: 'Pill', description: 'Fully rounded, friendly' },
      { id: 'sharp', title: 'Sharp', description: 'Square corners, precise' },
    ],
  },
  {
    id: 'components',
    title: 'Which components are you reaching for first?',
    multiSelect: true,
    options: [
      { id: 'input', title: 'InputMessage', description: 'Chat-style composer with attachments' },
      { id: 'thinking', title: 'ThinkingSteps', description: 'Streamed reasoning steps' },
      { id: 'ask', title: 'AskUserQuestions', description: 'Stepped question flows' },
      { id: 'tabs', title: 'Tabs', description: 'Quiet segmented tabs' },
      { id: 'nav', title: 'NavMenu', description: 'Sidebar navigation' },
    ],
    nextLabel: 'Continue',
  },
  {
    id: 'drew',
    title: 'What drew you to Fluid Functionalism?',
    options: [
      { id: 'motion', title: 'Motion', description: 'Springs that feel alive' },
      { id: 'craft', title: 'Craft', description: 'Pixel-level polish' },
      { id: 'tokens', title: 'Tokens', description: 'Shape and elevation systems' },
    ],
    allowOther: true,
    otherPlaceholder: 'Something else?',
  },
  {
    id: 'frameworks',
    title: 'Where will you ship these components?',
    multiSelect: true,
    options: [
      { id: 'next', title: 'Next.js', description: 'App Router projects' },
      { id: 'remix', title: 'Remix', description: 'Full-stack apps' },
      { id: 'vite', title: 'Vite + React', description: 'SPAs and dashboards' },
      { id: 'astro', title: 'Astro', description: 'Content-first sites' },
    ],
  },
  {
    id: 'themes',
    title: 'Which theme mode do you support?',
    options: [
      { id: 'light', title: 'Light only' },
      { id: 'dark', title: 'Dark only' },
      { id: 'system', title: 'System-aware' },
      { id: 'toggle', title: 'User toggle' },
    ],
  },
  {
    id: 'missing',
    title: "What's missing from the registry today?",
    multiSelect: true,
    options: [
      { id: 'data', title: 'Data table', description: 'Sortable, filterable rows' },
      { id: 'calendar', title: 'Calendar', description: 'Date picker and range' },
      { id: 'command', title: 'Command menu', description: 'Fast keyboard launcher' },
    ],
    allowOther: true,
    otherPlaceholder: 'Tell us what to build next…',
    nextLabel: 'Send feedback',
  },
  {
    id: 'recommend',
    title: 'Would you recommend Fluid Functionalism to a teammate?',
    skippable: false,
    options: [
      { id: 'yes', title: 'Yes', description: 'Already have' },
      { id: 'soon', title: 'Soon', description: 'Once it covers more ground' },
      { id: 'unsure', title: 'Not sure yet', description: 'Still evaluating' },
    ],
  },
] satisfies ReadonlyArray<AskUserQuestion>
