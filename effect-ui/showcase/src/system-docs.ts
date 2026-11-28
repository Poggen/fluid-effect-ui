/* @license Adapted from Fluid Functionalism cc276ca0. MIT, copyright 2026 Micka Touillaud. */
import { Html } from '@effect/ui/html'
import { Schema } from 'effect'
import { Appearance } from './preferences'
import { narrative } from './system-docs-narrative'
import { systemSupplement } from './system-docs-demos'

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

export const systemDocGaps: Readonly<Record<Exclude<SystemDoc, 'reveal' | 'motion'>, string>> = {
  'fluid-hover':
    'The cursors demonstrate the same nearest-row behavior as a mouse. The 200-row list measures the actual pick and changes to the highlight’s layout.',
  scrollbars:
    'These examples use native Effect UI ScrollArea. The comparison pauses while the reader uses either list or has reduced motion enabled.',
  sizes:
    'The region owner supplies explicit size props to its controls and menus. The inspector measures the actual control geometry on pointer hover or keyboard focus.',
  skill:
    'The examples compare generic controls with the Fluid implementations. Both copy controls write to the clipboard only when activated.',
  surfaces:
    'The native previews use explicit presentation props for nesting. The invite demo keeps its email and role selections local.',
  typography:
    'The live text measurements use the active browser font and size. Markdown editing uses vanilla Tiptap, and its Inspect control shows the selected block’s line boxes and top margin.',
}

const headingId = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

export const SystemDocs = Html.component({
  name: 'Showcase.SystemDocs',
  props: Schema.Struct({ slug: SystemDoc, appearance: Appearance }),
  slots: ['typographyHeadingFont'],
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
              !(slug === 'reveal' && section.title === 'Setup and behavior') &&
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
                    slug === 'surfaces' ? systemSupplement(h, slug, title, appearance) : undefined,
                    (slug === 'typography' || slug === 'skill') &&
                      systemSupplement(h, slug, title, appearance),
                  ),
              ),
              slug === 'typography' &&
                section.title === 'Heading font' &&
                h.slots.typographyHeadingFont,
              systemSupplement(h, slug, section.title, appearance),
            ),
        ),
        slug !== 'reveal' &&
          slug !== 'motion' &&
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
