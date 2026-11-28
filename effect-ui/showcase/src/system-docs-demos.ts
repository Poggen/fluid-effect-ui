/* @license Adapted from Fluid Functionalism cc276ca0. MIT, copyright 2026 Micka Touillaud. */
import type { Html } from '@effect/ui/html'
import { FluidHoverSpecimen } from './system-fluid-hover-demos'
import { ScrollbarSpecimen } from './system-scrollbar-demos'
import { RevealSpecimen } from './system-reveal-demo'
import { MotionSpecimen, SpringReference } from './system-motion-demo'
import { SurfaceSpecimen } from './system-surfaces-demo'
import { Appearance } from './preferences'
import { skillSpecimen } from './system-skill-demos'
import { typographySpecimen } from './system-typography-demos'
import { SizeSpecimen } from './system-sizes-demo'
import type { SystemDoc } from './system-docs'

const gaps = [
  ['Above display and title', 24, 16],
  ['Above subtitle', 20, 12],
  ['Below display, title, and subtitle', 8, 4],
  ['Between body blocks', 12, 8],
  ['Above caption', 8, 4],
  ['Between list items', 4, 4],
  ['Around a divider', 24, 16],
] as const

const table = <Msg>(
  h: Html.H<Msg>,
  label: string,
  headers: readonly string[],
  rows: readonly (readonly string[])[],
) =>
  h.div
    .attr('role', 'region')
    .attr('aria-label', label)
    .attr('tabindex', '0')
    .class('size-full rounded-[inherit] overflow-x-auto scroll-fade-x')
    .children(
      h.table
        .class(
          'w-full border-collapse text-site-body tabular-nums [&_th:first-child]:pl-0 [&_td:first-child]:pl-0',
        )
        .children(
          h.thead.children(
            h.tr.children(
              headers.map((header) =>
                h.th
                  .attr('scope', 'col')
                  .class('px-3 py-2 text-left text-foreground')
                  .children(header),
              ),
            ),
          ),
          h.tbody.children(
            rows.map((row) =>
              h.tr.children(
                row.map((cell) => h.td.class('px-3 py-2 text-muted-foreground').children(cell)),
              ),
            ),
          ),
        ),
    )

export const systemSupplement = <Msg>(
  h: Html.H<Msg>,
  slug: SystemDoc,
  title: string,
  appearance: typeof Appearance.Type,
) => {
  if (slug === 'skill' && title === 'What it does') {
    const steps = [
      ['Read your stack', 'To understand your project.'],
      ['Suggests 2 to 5 upgrades', 'Ranked by what your users will notice.'],
      ['Aligns your UI', 'Installs what fits, matches the rest.'],
    ] as const
    return h.ol
      .class('relative mt-2 flex flex-col border-l border-border')
      .children(
        steps.map(([heading, detail]) =>
          h.li
            .key(heading)
            .class('relative flex flex-col gap-1 py-3 pl-6')
            .children(
              h.span
                .attr('aria-hidden', 'true')
                .class('absolute top-5 -left-1 size-2 rounded-full bg-foreground'),
              h.h3.class('text-site-subtitle text-foreground').children(heading),
              h.p.class('text-site-body text-muted-foreground').children(detail),
            ),
        ),
      )
  }
  if (slug === 'skill' && title === 'What it knows')
    return h.a
      .attr('href', 'https://fluidfunctionalism.com/docs/skill')
      .class('text-site-body text-foreground underline underline-offset-4')
      .children('Read the upstream skill')
  if (slug === 'skill') return skillSpecimen(h, title, appearance)
  if (slug === 'fluid-hover') {
    const variants = {
      'Blink or glide': 'comparison',
      'Show the math': 'math',
      '3 axes': 'axes',
      'When to split a list': 'split',
      'What it costs': 'cost',
    } as const
    const variant = Object.entries(variants).find(([heading]) => heading === title)?.[1]
    return variant === undefined
      ? undefined
      : FluidHoverSpecimen(h, { key: variant, props: { appearance, label: title, variant } })
  }
  if (slug === 'surfaces') {
    const variants = {
      'The problem': 'problem',
      Tokens: 'tokens',
      Substrate: 'substrate',
      Elevated: 'elevated',
      'Move through levels': 'stack',
      'Invite dialog': 'invite',
      'Color picker': 'color',
    } as const
    const variant = Object.entries(variants).find(([label]) => label === title)?.[1]
    return variant === undefined
      ? undefined
      : SurfaceSpecimen(h, { key: variant, props: { variant, appearance, label: title } })
  }
  if (slug === 'motion') {
    if (title === 'Three speeds' || title === 'Slow in, faster out')
      return MotionSpecimen(h, {
        key: title,
        props: { appearance, mode: title === 'Three speeds' ? 'speeds' : 'modal' },
      })
    if (title === 'All tokens')
      return h.div.class('not-typeset flex flex-col').children(
        (['fast', 'moderate', 'slow'] as const).map((tier) =>
          SpringReference(h, { key: tier, props: { appearance, tier } }),
        ),
        h.div
          .class('flex flex-col gap-2 pt-8')
          .children(
            h.h3.class('text-site-subtitle text-foreground').children('Reduced motion'),
            h.p
              .class('text-site-body text-muted-foreground')
              .children(
                'The previews follow the operating system’s reduced motion setting. Modal fades remain, and travel and scale changes happen without animation.',
              ),
          ),
      )
  }
  if (slug === 'reveal') {
    if (title === 'Landing' || title === 'Product') {
      return h.div
        .class('flex flex-col gap-4')
        .children(
          RevealSpecimen(h, { key: title, props: { appearance, preset: title } }),
          title === 'Product' &&
            h.p
              .class('text-site-body text-muted-foreground')
              .children(
                'Slow data shows a skeleton in the loading fill, bg-hover. Wrap it and the real block in reveal-swap, and add reveal-items to both for rows one by one.',
              ),
        )
    }
    if (title === 'Setup and behavior') {
      const lists = [
        {
          title: 'Set it up',
          items: [
            'Put everything on screen at first paint in the hero, product shot included.',
            'Keep the header, sidebar, and footer outside the container.',
            'In a grid, add reveal-scroll to each card, and again inside it so its content follows, like the Showcase.',
            'Use overflow: clip around anything that reveals on scroll.',
          ],
        },
        {
          title: 'Built in',
          items: [
            'Landing steps ride spring.slow, product steps ride spring.moderate, and scroll steps follow the scroll. The presets work with CSS alone.',
            'Cards already on screen at load play right after the hero.',
            'Browsers without scroll timelines show every section in place.',
            'Reduced motion keeps the fades and stops the rise, scale, scroll motion, and pulse.',
          ],
        },
      ]
      return h.div.class('grid gap-6 sm:grid-cols-2').children(
        lists.map(({ title, items }) =>
          h.div
            .key(title)
            .class('flex flex-col gap-2')
            .children(
              h.h2.class('text-site-title leading-none text-foreground').children(title),
              h.ul
                .class('flex list-disc flex-col gap-1.5 pl-5 marker:text-muted-foreground')
                .children(
                  items.map((item) =>
                    h.li
                      .key(item)
                      .class('pl-1 text-site-body text-muted-foreground')
                      .children(item),
                  ),
                ),
            ),
        ),
      )
    }
    if (title === 'Reference') {
      return h.div.class('flex flex-col gap-4').children(
        h.h3.class('text-site-subtitle text-foreground').children('Presets'),
        table(
          h,
          'Reveal presets',
          ['Class', 'Description'],
          [
            [
              '.reveal-landing',
              'The hero plays on load. Sections rise and leave on scroll. 12px rise, 0.94 scale, 0.1s steps on spring.slow, from 12px to 120px of scroll.',
            ],
            [
              '.reveal-landing-subtle',
              '8px rise, 0.98 scale, 0.06s steps on spring.slow, from 8px to 60px of scroll.',
            ],
            [
              '.reveal-product',
              'Blocks fade in on load, 0.06s apart on spring.moderate. Nothing moves on scroll.',
            ],
            ['.reveal-product-subtle', '0.04s steps.'],
            [
              '.reveal-scroll',
              'Reveals a deeper section. Its parent section stays still. Nested reveals follow half a range later.',
            ],
          ],
        ),
        h.h3.class('text-site-subtitle text-foreground').children('Loading'),
        table(
          h,
          'Reveal loading',
          ['Class', 'Description'],
          [
            [
              '.reveal-swap',
              'Stacks a skeleton and its real block. When the data lands, one crossfades into the other.',
            ],
            [
              '.reveal-items',
              'Children arrive one by one, with at most eight steps. Works inside a preset or beside it.',
            ],
          ],
        ),
      )
    }
    return undefined
  }
  if (slug === 'scrollbars') {
    if (title === 'The problem' || title === 'The fade')
      return ScrollbarSpecimen(h, {
        key: title,
        props: {
          appearance,
          variant: title === 'The problem' ? 'comparison' : 'fade',
          label: title,
        },
      })
    if (title === 'Examples')
      return h.div.class('flex flex-col gap-4').children(
        h.h3.class('text-site-subtitle text-foreground').children('Horizontal'),
        h.p
          .class('text-site-body text-muted-foreground')
          .children('A row wider than its container, faded with the horizontal variant.'),
        ScrollbarSpecimen(h, {
          key: 'horizontal',
          props: { appearance, variant: 'horizontal', label: 'Horizontal' },
        }),
        h.h3.class('text-site-subtitle text-foreground').children('Double overflow'),
        h.p
          .class('text-site-body text-muted-foreground')
          .children('A table taller and wider than its box. Both axes get a scrollbar.'),
        ScrollbarSpecimen(h, {
          key: 'both',
          props: { appearance, variant: 'both', label: 'Double overflow' },
        }),
      )
    if (title === 'API reference')
      return table(
        h,
        'ScrollArea API',
        ['Prop', 'Type', 'Default', 'Description'],
        [
          ['orientation', 'vertical | horizontal | both', 'vertical', 'Scrollable axes'],
          ['shape', 'sharp | rounded | pill', 'rounded', 'Track and thumb shape'],
          ['fade', 'boolean', 'false', 'Fade the edges with more content'],
          [
            'dividers',
            'boolean',
            'false',
            'Show vertical edge dividers where more content follows',
          ],
          ['className', 'string', '—', 'Set the scroll frame size and styling'],
          ['viewportClassName', 'string', '—', 'Style the scrolling viewport'],
          ['contentClassName', 'string', '—', 'Style the content inside the viewport'],
        ],
      )
  }
  if (slug === 'typography') {
    if (title === 'Spacing')
      return table(
        h,
        'Typography spacing',
        ['Gap', 'Default', 'Compact'],
        gaps.map(([label, normal, compact]) => [label, `${normal}px`, `${compact}px`]),
      )
    return typographySpecimen(h, title, appearance)
  }
  if (slug === 'sizes') {
    if (title === 'The principle' || title === 'Compact regions')
      return SizeSpecimen(h, {
        key: title,
        props: { appearance, mode: title === 'The principle' ? 'toolbar' : 'region' },
      })
    if (title === 'Token reference')
      return h.div.class('flex min-w-0 flex-col gap-4').children(
        SizeSpecimen(h, { key: 'inspector', props: { appearance, mode: 'inspector' } }),
        h.div.class('min-w-0 [&_table]:min-w-[560px]').children(
          table(
            h,
            'Size tokens',
            ['Token', 'Applies to', 'Default', 'Compact'],
            [
              ['control', 'Control and menu row height', 'h-9 · 36px', 'h-7 · 28px'],
              [
                'segmentItem + segmentPad',
                'Segment height and inset',
                '28px + 4px inset',
                '24px + 2px inset',
              ],
              ['text', 'Control labels', '13px / 20px', '12px / 18px'],
              [
                'field',
                'Editable text',
                '13px / 20px, 16px on touch',
                '12px / 18px, 16px on touch',
              ],
              ['icon', 'Leading and trailing glyphs', '16px', '14px'],
              ['px / itemPx', 'Control / row horizontal padding', '12px / 8px', '10px / 6px'],
              ['gap', 'Icon-to-label and control spacing', '8px', '4px'],
            ],
          ),
        ),
      )
    if (title === 'Region presentation')
      return table(
        h,
        'Region presentation',
        ['Prop', 'Type', 'Default', 'Description'],
        [
          [
            'size',
            'default | compact',
            'default',
            'Resolve once in the owner and pass to each control, including popups.',
          ],
        ],
      )
    if (title === 'Component size prop')
      return table(
        h,
        'Component size prop',
        ['Prop', 'Type', 'Default', 'Description'],
        [
          [
            'size',
            'default | compact',
            'default',
            'Shared option on Select, Tabs, Dropdown, CheckboxGroup, InputGroup and other Fluid controls.',
          ],
          [
            'buttonSize',
            'default | compact',
            'default',
            'Button’s text-control size; the icon-only variants have separate names.',
          ],
        ],
      )
  }
  return undefined
}
