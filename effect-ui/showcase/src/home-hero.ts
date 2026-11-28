/* @license Layout adapted from Fluid Functionalism cc276ca0. MIT. */
import type { Html } from '@effect/ui/html'
import { LinkButton } from '@effect-ui-visuals/fluid/button'
import type { AppearancePatch } from './preferences'
import { InstallPromptButton } from './install-prompt-button'
import { Routes } from './routes'

export function HomeHero<Msg>(h: Html.H<Msg>, search: typeof AppearancePatch.Type) {
  return h.header.class('w-full max-w-[680px] mx-auto py-20 sm:py-28 px-6').children(
    h.h1
      .class('text-site-display font-bold text-foreground leading-none')
      .children('Fluid Functionalism'),
    h.p
      .class('mt-2 text-site-body text-muted-foreground')
      .children('Refined UI components with satisfying hover.'),
    h.div.class('mt-4 flex flex-wrap items-center gap-2').children(
      InstallPromptButton(h, { key: 'home-install-prompt', props: { search } }),
      LinkButton(h, {
        href: Routes.print(Routes.Introduction({ search })),
        variant: 'secondary',
        buttonSize: 'compact',
        shape: search.shape ?? 'sharp',
        children: ['Learn more'],
      }),
      LinkButton(h, {
        href: '#showcase-demo',
        variant: 'ghost',
        buttonSize: 'compact',
        shape: search.shape ?? 'sharp',
        className: 'hidden sm:inline-flex',
        children: ['See demo'],
      }),
    ),
  )
}
