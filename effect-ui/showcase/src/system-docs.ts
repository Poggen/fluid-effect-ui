/* @license Adapted from Fluid Functionalism cc276ca0. MIT, copyright 2026 Micka Touillaud. */
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Appearance } from './preferences'
import { narrative } from './system-docs-narrative'
import { systemDemo, systemSupplement } from './system-docs-demos'

export const SystemDoc = Schema.Literals([
  'fluid-hover',
  'motion',
  'reveal',
  'scrollbars',
  'sizes',
  'skill',
  'surfaces',
  'typography',
])
export type SystemDoc = typeof SystemDoc.Type

export const systemDocGaps: Readonly<Record<SystemDoc, string>> = {
  'fluid-hover':
    'The checked blink/glide comparison, nearest-dot math, 3-axis grid, split-list and 200-row measurement demonstrations used the historical Foldkit implementation. The native menu below demonstrates the available shared hover treatment; it does not replace those measurements.',
  motion:
    'The checked spring tracks and side-by-side modal exit comparison used the historical motion and presence owners. The native dialog below exercises the available Effect UI dialog; it does not reproduce the timing comparison.',
  reveal:
    'The checked replay, Default/Subtle tabs, skeleton/data swap and scroll-owned landing/product demonstrations used the historical Foldkit implementation. The static specimen below uses the same shipped reveal CSS, without those original controls.',
  scrollbars:
    'The native ScrollArea below replaces the primitive. The checked problem comparison, horizontal-overflow and double-overflow demonstrations have not been ported to this editorial page.',
  sizes:
    'The native toolbar below uses explicit size props. The checked live hover/focus token measurement and SizeProvider presentation context have not been ported. This cohort has no SizeProvider export.',
  skill:
    'The checked generic/Fluid tab, menu and clipboard comparison used the historical Foldkit implementation. The upstream agent skill is not an Effect UI install contract.',
  surfaces:
    'The checked draggable nesting ladder, invite dialog and color picker demonstrations used the historical presentation context. The native Elevated example below demonstrates nested levels and independently set shadows through explicit presentation props.',
  typography:
    'The five-style table and spacing reference are preserved below. The checked font picker, editable markdown, optical-weight, rolling count, trim and wrapping comparisons used the historical Foldkit implementation and are not mounted here. F/S shortcuts are not installed in this preview.',
}

const headingId = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export const SystemDocs = Html.component({
  name: 'Showcase.SystemDocs',
  props: Schema.Struct({ slug: SystemDoc, appearance: Appearance }),
  model: Schema.Void,
  message: Schema.Never,
}).make({
  init: () => undefined,
  update: ($) => $.model,
  view: (h) => {
    const { slug, appearance } = h.props
    const text = narrative[slug]
    return h.article
      .attr('data-system-page', slug)
      .class(
        'py-20 sm:py-28 w-full max-w-[680px] mx-auto flex flex-col gap-8 px-6 system-docs typeset',
      )
      .children(
        h.header.children(
          h.h1
            .class('text-site-display font-bold text-foreground leading-none')
            .children(text.title),
          h.p.class('mt-2 text-site-body text-muted-foreground').children(text.lead),
          text.intro ? h.p.children(text.intro) : undefined,
        ),
        text.sections.map((section) =>
          h.section
            .id(headingId(section.title))
            .class('flex flex-col gap-4 pt-6')
            .children(
              h.h2
                .class('-mb-2 text-site-title text-foreground leading-none')
                .children(section.title),
              section.paragraphs.map((paragraph) =>
                h.p.class('text-site-body text-muted-foreground').children(paragraph),
              ),
              section.items.length
                ? h.ul
                    .class('flex list-disc flex-col gap-1.5 pl-5 marker:text-muted-foreground')
                    .children(section.items.map((item) => h.li.children(item)))
                : undefined,
              section.headings.map((title) =>
                h.h3.class('text-site-subtitle text-foreground').children(title),
              ),
              section.subsections?.map(({ title, paragraph }) =>
                h.section
                  .class('flex flex-col gap-2')
                  .children(
                    h.h3.class('text-site-subtitle text-foreground').children(title),
                    h.p.class('text-site-body text-muted-foreground').children(paragraph),
                  ),
              ),
              systemSupplement(h, slug, section.title, appearance),
            ),
        ),
        systemDemo(h, slug, appearance),
        h.details
          .class('text-site-body text-muted-foreground')
          .children(
            h.summary.class('cursor-pointer text-foreground').children('Effect UI port notes'),
            h.p.attr('data-system-gap', slug).children(systemDocGaps[slug]),
          ),
        h.nav
          .attr('aria-label', 'System pages')
          .class('flex flex-wrap gap-x-4 gap-y-2 text-site-caption')
          .children(
            SystemDoc.literals.map((page) =>
              h.a
                .attr('href', `/${page}`)
                .attr('aria-current', page === slug ? 'page' : undefined)
                .children(narrative[page].title),
            ),
          ),
        h.footer
          .class(
            '[.system-docs_&]:[margin-block-start:4rem] [.system-docs_&]:py-6 [.system-docs_&]:[border-block-start:1px_solid_var(--border)] [.system-docs_&]:text-muted-foreground',
          )
          .children(
            'Adapted from ',
            h.a
              .attr('href', `https://www.fluidfunctionalism.com/docs/${slug}`)
              .children('Fluid Functionalism'),
            ' by Micka Touillaud. ',
            h.a
              .attr(
                'href',
                `https://github.com/mickadesign/fluid-functionalism/blob/cc276ca0f40e5ede8cf71d96bff2c0fddf80ea96/app/docs/${slug}/page.tsx`,
              )
              .children('Original source'),
            ' · MIT license.',
          ),
      )
  },
})
