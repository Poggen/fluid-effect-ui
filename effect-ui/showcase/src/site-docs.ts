import type { Html } from '@effect/ui/html'
import { CodeBlock } from '@effect-ui-visuals/fluid/code-block'
import type { Appearance, AppearancePatch } from './preferences'
import { Routes } from './routes'
import { HomeHero } from './home-hero'
import { installCommand } from './home-install-prompt'

const routes = Routes
const docLink = 'text-foreground underline underline-offset-4'
const sectionClass = 'flex flex-col gap-3'
export function home<Msg>(h: Html.H<Msg>, search: typeof AppearancePatch.Type) {
  return HomeHero(h, search)
}

export function introduction<Msg>(h: Html.H<Msg>, search: typeof AppearancePatch.Type) {
  return h.article.class('w-full max-w-[680px] mx-auto py-20 sm:py-28 px-6 space-y-8').children(
    h.header.children(
      h.h1.class('text-site-display text-foreground leading-none').children('Introduction'),
      h.p
        .class('mt-2 text-site-body text-muted-foreground')
        .children('Why these components feel different.'),
    ),
    h.section
      .class(sectionClass)
      .children(
        h.h2.class('text-site-title').children('Motion that communicates'),
        h.p
          .class('text-site-body text-muted-foreground')
          .children(
            "Every animation here points at something. When two list items merge their backgrounds, the component tells you they belong together. The hover highlight follows your cursor before you click, so the row you're about to land on confirms itself first. Motion has a job to create meaning.",
          ),
      ),
    h.section
      .class(sectionClass)
      .children(
        h.h2.class('text-site-title').children('Hover as preview'),
        h.p
          .class('text-site-body text-muted-foreground')
          .children(
            "The interaction starts before you click. The closest interactive thing to your cursor gets a faint highlight; buttons gain a little weight as you approach. By the time your finger lands, you've had a moment to reconsider, which is mostly the point.",
          ),
      ),
    h.section.class(sectionClass).children(
      h.h2.class('text-site-title').children('Native foundations'),
      h.p
        .class('text-site-body text-muted-foreground')
        .children(
          'Fluid controls compose with Effect UI primitives. Bklit renders through scoped chart mounts. Ramka expands one chart or opens a native lightbox.',
        ),
      h.a
        .class(docLink)
        .attr('href', routes.print(routes.Installation({ search })))
        .children('Install components'),
    ),
  )
}

export function installation<Msg>(h: Html.H<Msg>, appearance: typeof Appearance.Type) {
  return h.article.class('w-full max-w-[680px] mx-auto py-20 sm:py-28 px-6 space-y-8').children(
    h.header.children(
      h.h1.class('text-site-display text-foreground leading-none').children('Installation'),
      h.p
        .class('mt-2 text-site-body text-muted-foreground')
        .children('Install Fluid controls, Bklit charts and Ramka in an Effect UI application.'),
    ),
    h.section
      .class(sectionClass)
      .children(
        h.h2.class('text-site-title').children('Pin Effect UI'),
        h.p
          .class('text-site-body text-muted-foreground')
          .children(
            'Merge the pinned dependencies, overrides and patchedDependencies from the example into your package.json. Save the patch under patches/ in your app, then run bun install.',
          ),
        h.div
          .class('flex flex-wrap gap-4')
          .children(
            h.a
              .class(docLink)
              .attr('href', '/install/package.json')
              .children('Example package.json'),
            h.a
              .class(docLink)
              .attr('href', '/install/patches/ui-kit-22128c6-dialog-keyboard.patch')
              .attr('download', 'ui-kit-22128c6-dialog-keyboard.patch')
              .children('Download the UI Kit patch'),
          ),
      ),
    h.section.class(sectionClass).children(
      h.h2.class('text-site-title').children('Install from the registry'),
      CodeBlock(h, {
        id: 'install-effect-ui',
        language: 'shell',
        wrap: true,
        code: installCommand,
        shape: appearance.shape,
        size: appearance.size,
      }),
      h.p
        .class('text-site-body text-muted-foreground')
        .children(
          'Import the installed family styles in Tailwind and render the components with an Effect UI host.',
        ),
    ),
  )
}

export function composition<Msg>(h: Html.H<Msg>, appearance: typeof Appearance.Type) {
  return h.article.class('w-full max-w-[680px] mx-auto py-20 sm:py-28 px-6 space-y-8').children(
    h.header.children(
      h.h1
        .class('text-site-display text-foreground leading-none')
        .children('Compose with boundaries.'),
      h.p
        .class('mt-2 text-site-body text-muted-foreground')
        .children(
          'Typed props and events connect components. Effect scopes own browser resources.',
        ),
    ),
    h.section.class(sectionClass).children(
      h.h2.class('text-site-title').children('The owner accepts changes'),
      h.p
        .class('text-site-body text-muted-foreground')
        .children(
          'Keep the accepted selection in the parent and map the child’s request to a parent message. A menu can own keyboard focus while the parent owns the selected value.',
        ),
      CodeBlock(h, {
        id: 'composition-select',
        language: 'typescript',
        shape: appearance.shape,
        size: appearance.size,
        code: [
          'Select(h, {',
          "  key: 'period',",
          "  props: { id: 'period', open, value, items },",
          '  onEmit: {',
          '    RequestedOpen: () => Message.Toggled({ open: true }),',
          '    RequestedClose: () => Message.Toggled({ open: false }),',
          '    Picked: ({ value }) => Message.Selected({ value }),',
          '    Settled: () => undefined,',
          '  },',
          '})',
        ].join('\n'),
      }),
    ),
    h.section
      .class(sectionClass)
      .children(
        h.h2.class('text-site-title').children('A mount owns the browser resource'),
        h.p
          .class('text-site-body text-muted-foreground')
          .children(
            'Charts render an accessible server view and attach their interactive renderer in a scoped mount. Keep the chart key and ID stable when passing new data or opening it in Ramka.',
          ),
        h.a
          .class(docLink)
          .attr('href', routes.print(routes.Maximize()))
          .children('See chart maximization'),
      ),
  )
}
