/* @license Documentation examples from Fluid Functionalism 1f716642. MIT. See ../../../fluid/NOTICE. */
import { Subscription, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import {
  ThinkingStep,
  ThinkingSteps,
  ThinkingStepDetails,
  ThinkingStepSource,
  ThinkingStepSources,
  ThinkingStepImage,
} from '@effect-ui-visuals/fluid/thinking-steps'
import type { ThinkingStepProps } from '@effect-ui-visuals/fluid/thinking-steps'
import { Duration, Schema, Stream } from 'effect'
import { Appearance } from './preferences'
import mickaPortrait from './assets/micka.png'
import referenceImage from './assets/thinking-steps-reference.png'

export const ReasoningVariant = Schema.Literals([
  'basic',
  'minimal',
  'streaming',
  'streaming-text',
  'images',
  'full',
  'trace',
  'gallery',
])
const Message = UiSchema.TaggedEnum({
  Toggled: { part: Schema.Literals(['open', 'details', 'work', 'plan']), open: Schema.Boolean },
  Playback: {},
  Ticked: {},
})
const Tick = Subscription.make(
  'Showcase.ReasoningTimer',
  Stream.tick(Duration.millis(40)).pipe(Stream.map(() => Message.Ticked())),
)
const streamingRows = [
  { label: 'Searching for micka.design', icon: 'search' },
  { label: 'Reading sources', icon: 'globe' },
  { label: 'Analyzing portfolio', icon: 'brain' },
  { label: 'Complete', icon: 'check' },
] as const
const imageRows = [
  { label: 'Searching for reference', icon: 'search' },
  { label: 'Found screenshot', icon: 'image' },
  {
    label: 'Analyzing layout',
    icon: 'brain',
    description: 'Inspecting spacing, typography scale, and color usage.',
  },
  { label: 'Analysis complete', icon: 'check' },
] as const
const fullRows = [
  { label: 'Searching for micka.design', icon: 'search' },
  { label: 'Reading profile', icon: 'globe' },
  { label: 'Exploring source code', icon: 'search' },
  { label: 'Looking for similar work', icon: 'globe' },
  { label: 'Analyzing results', icon: 'brain', description: 'Compiling findings into a summary.' },
  { label: 'Research complete', icon: 'check' },
] as const
const textRows = [
  {
    label: 'Loading dataset',
    description:
      'Establishing a connection to the data warehouse and streaming 2.4 million rows across 47 columns into a memory-mapped buffer.',
  },
  {
    label: 'Validating schema',
    description:
      'Running a full schema validation pass against the canonical type definitions and checking foreign key references.',
  },
  {
    label: 'Transforming records',
    description:
      'Applying the normalization pipeline: flattening nested objects, deduplicating records, and converting timestamps.',
  },
  {
    label: 'Running quality checks',
    description:
      'Executing 23 data quality assertions and confirming referential integrity against all five dimension tables.',
  },
  {
    label: 'Writing output',
    description:
      'Compressing the validated dataset and registering the new partition metadata in the Hive metastore.',
  },
  { label: 'Pipeline complete' },
] as const
const deadlines = {
  streaming: [400, 1800, 3400, 4800, 5600],
  'streaming-text': [400, 6000, 12000, 18000, 24000, 30000, 32000],
  images: [400, 1800, 3400, 5000, 6000],
  full: [400, 1600, 2800, 3800, 5000, 6200, 7200],
}

function playbackTimings(variant: typeof ReasoningVariant.Type | undefined) {
  return variant === 'streaming' ||
    variant === 'streaming-text' ||
    variant === 'images' ||
    variant === 'full'
    ? deadlines[variant]
    : undefined
}

export const ReasoningDemos = Html.component({
  name: 'Showcase.ReasoningDemos',
  props: Schema.Struct({
    appearance: Appearance,
    variant: Schema.optionalKey(ReasoningVariant),
  }),
  model: Schema.Struct({
    open: Schema.Boolean,
    details: Schema.Boolean,
    work: Schema.Boolean,
    plan: Schema.Boolean,
    playing: Schema.Boolean,
    duration: Schema.Natural,
  }),
  message: Message,
}).make({
  init: ({ props }) => ({
    open: props.variant !== 'trace',
    details: false,
    work: true,
    plan: true,
    playing: false,
    duration: 0,
  }),
  subscriptions: ({ model }) => (model.playing ? [Tick] : []),
  update: {
    Toggled: ($, { part, open }) => $.evolve({ [part]: open }),
    Playback: ($) => {
      const end = playbackTimings($.props.variant)?.at(-1) ?? 2400
      return $.evolve(
        $.model.duration >= end || $.props.variant === 'trace'
          ? { playing: true, duration: 0, open: true }
          : { playing: !$.model.playing },
      )
    },
    Ticked: ($) => {
      const duration = $.model.duration + 40
      const end = playbackTimings($.props.variant)?.at(-1) ?? 2400
      return $.evolve({
        duration,
        playing: duration < end,
        ...($.props.variant === 'trace' && duration >= end ? { open: false } : {}),
      })
    },
  },
  view: (h, model) => {
    const { variant, appearance } = h.props
    const { shape, size } = appearance
    const step = (props: ThinkingStepProps<typeof Message.Type>) =>
      ThinkingStep(h, { ...props, shape, size })
    const details = () =>
      ThinkingStepDetails(h, {
        key: 'reasoning-details',
        open: model.details,
        label: 'Explored 6 files',
        details: [
          'Read accordion.tsx',
          'Read icon-context.tsx',
          'Read badge.tsx',
          'Read use-fluid-hover.ts',
          'Read components.ts',
          'Read postbuild-registry.mjs',
        ],
        shape,
        size,
        onToggled: (open) => Message.Toggled({ part: 'details', open }),
      })
    const sources = (domains: readonly string[]) =>
      ThinkingStepSources(h, {
        children: domains.map((domain) =>
          ThinkingStepSource(h, {
            children: [domain],
            ...(variant === 'gallery' ? { shape } : {}),
          }),
        ),
      })
    if (variant === 'gallery')
      return h.div.class('w-full max-w-[380px]').children(
        ThinkingSteps(h, {
          key: 'gallery-research',
          open: model.open,
          label: 'Research Agent',
          shape,
          size,
          onToggled: (open) => Message.Toggled({ part: 'open', open }),
          children: [
            step({
              icon: 'search',
              label: 'Searching profiles',
              children: [sources(['x.com', 'github.com'])],
            }),
            step({
              icon: 'globe',
              label: 'Reading portfolio',
              children: [
                ThinkingStepDetails(h, {
                  key: 'gallery-research-details',
                  open: model.details,
                  label: 'Explored 4 pages',
                  details: [
                    'Read about.html',
                    'Read projects.html',
                    'Read resume.pdf',
                    'Read contact.html',
                  ],
                  shape,
                  size,
                  onToggled: (open) => Message.Toggled({ part: 'details', open }),
                }),
              ],
            }),
            step({
              icon: 'search',
              label: 'Searching recent work',
              children: [sources(['figma.com', 'behance.net'])],
            }),
            step({
              icon: 'brain',
              label: 'Analyzing results',
              description: 'Compiling findings into a summary.',
              status: 'active',
              isLast: true,
            }),
          ],
        }),
      )
    const frame = 'relative flex min-h-[120px] items-center justify-center px-4 py-12 sm:px-8'
    const timings = playbackTimings(variant)
    if (variant === 'trace')
      return h.div.class(frame).children(
        h.div.class('flex w-full max-w-[360px] flex-col gap-4').children(
          h.div.class('flex flex-col items-start gap-1').children(
            ThinkingSteps(h, {
              key: 'trace-thought',
              open: model.open,
              running: model.playing,
              label: model.playing ? 'Thinking' : 'Thought',
              ...(model.playing ? {} : { meta: '12s' }),
              shape,
              size,
              onToggled: (open) => Message.Toggled({ part: 'open', open }),
              children: [
                'The build is slow because image optimization runs on every deploy: its cache key includes the commit hash, so nothing is ever reused.',
              ],
            }),
            h.button
              .attr('type', 'button')
              .disabled(model.playing)
              .class(
                'ml-3 cursor-pointer text-site-caption text-muted-foreground underline underline-offset-2 outline-none hover:text-foreground disabled:cursor-default disabled:opacity-50 focus-visible:ring-1 focus-visible:ring-[color:var(--focus-ring,#6B97FF)]',
              )
              .on('click', Message.Playback())
              .children('Think again'),
          ),
          ThinkingSteps(h, {
            key: 'trace-work',
            open: model.work,
            label: 'Worked',
            meta: '3 steps',
            shape,
            size,
            onToggled: (open) => Message.Toggled({ part: 'work', open }),
            children: [
              step({ icon: 'search', label: 'Searched the docs', meta: '0.4s' }),
              step({
                icon: 'globe',
                label: 'Read the Image component docs',
                href: 'https://nextjs.org/docs/app/api-reference/components/image',
              }),
              step({
                icon: 'circle-alert',
                label: 'Failed to run pnpm lint',
                status: 'error',
                isLast: true,
              }),
            ],
          }),
          ThinkingSteps(h, {
            key: 'trace-plan',
            open: model.plan,
            label: 'Plan',
            meta: '1 of 3 done',
            shape,
            size,
            onToggled: (open) => Message.Toggled({ part: 'plan', open }),
            children: [
              step({ icon: 'check', label: 'Replace the imports' }),
              step({ icon: 'loader', label: 'Renaming the props', status: 'active' }),
              step({
                icon: 'circle',
                label: 'Run the type checker',
                status: 'upcoming',
                isLast: true,
              }),
            ],
          }),
        ),
      )
    const basic = [
      step({ icon: 'search', label: 'Searched the web' }),
      step({ icon: 'globe', label: 'Read 3 sources', children: [details()] }),
      step({ icon: 'check', label: 'Done', isLast: true }),
    ]
    if (timings === undefined) {
      const reasoning = ThinkingSteps(h, {
        key: 'reasoning',
        open: model.open,
        shape,
        size,
        onToggled: (open) => Message.Toggled({ part: 'open', open }),
        children:
          variant === 'minimal'
            ? [step({ label: 'Ran a command' }), step({ label: 'Done', isLast: true })]
            : basic,
      })
      return variant === undefined ? reasoning : h.div.class(frame).children(reasoning)
    }

    const rows: readonly ThinkingStepProps<typeof Message.Type>[] =
      variant === 'full'
        ? fullRows
        : variant === 'images'
          ? imageRows
          : variant === 'streaming-text'
            ? textRows
            : streamingRows
    const visible = timings.filter((time) => time <= model.duration).length
    const finished = visible === timings.length
    const image = (full: boolean) =>
      ThinkingStepImage(h, {
        src: full ? mickaPortrait : referenceImage,
        alt: full ? 'Micka profile card' : 'Fluid Functionalism homepage preview',
        caption: full ? 'Profile card' : 'Homepage screenshot',
        shape,
        size,
      })
    return h.div.class(frame).children(
      ThinkingSteps(h, {
        key: 'animated-reasoning',
        open: model.open,
        label:
          variant === 'images'
            ? 'Vision Agent'
            : variant === 'full'
              ? 'Research Agent'
              : 'Thinking',
        shape,
        size,
        onToggled: (open) => Message.Toggled({ part: 'open', open }),
        ...(variant === 'streaming-text' ? { className: 'w-full px-8' } : {}),
        children: rows.slice(0, visible).map((row, index) => {
          const active = !finished && index === visible - 1
          const description =
            active && variant === 'streaming-text'
              ? row.description?.slice(
                  0,
                  Math.max(0, Math.floor((model.duration - (timings[index] ?? 0)) / 5.33)),
                )
              : row.description
          return step({
            ...row,
            key: row.label,
            status: active ? 'active' : 'complete',
            isLast: index === Math.min(rows.length, visible) - 1,
            ...(description === undefined ? {} : { description }),
            children: [
              index === 0 &&
                visible > 1 &&
                variant === 'streaming' &&
                sources(['x.com', 'google.com', 'github.com']),
              index === 0 &&
                visible > 1 &&
                variant === 'full' &&
                sources(['x.com', 'instagram.com', 'github.com']),
              index === 1 &&
                visible > 2 &&
                (variant === 'images' || variant === 'full') &&
                image(variant === 'full'),
              index === 2 && visible > 3 && variant === 'full' && details(),
              index === 3 &&
                visible > 4 &&
                variant === 'full' &&
                sources(['figma.com', 'behance.net', 'google.com']),
            ],
          })
        }),
      }),
      h.button
        .attr('type', 'button')
        .class(
          'absolute right-3 top-3 cursor-pointer px-2 py-1 text-xs text-muted-foreground hover:text-foreground focus-visible:ring-1',
        )
        .on('click', Message.Playback())
        .children(model.playing ? 'Pause' : finished ? 'Replay' : 'Play'),
    )
  },
})
