import { expect, test } from 'bun:test'
import { HtmlServer } from '@effect/ui/html'
import { Locator, Scene } from '@effect/ui/testing'
import { Effect } from 'effect'
import { Breadcrumb, BreadcrumbEvents } from './breadcrumb.js'
import { BreadcrumbObservation, ObserveBreadcrumb } from './breadcrumb-observer.js'
import { ObserveFluidHover } from './fluid-hover-motion.js'

const props = {
  id: 'trail',
  expanded: false,
  items: [
    { id: 'home', label: 'Home', href: '/' },
    { id: 'team', label: 'Team' },
    { id: 'project', label: 'Project' },
    { id: 'reports', label: 'Reports' },
    { id: 'current', label: 'Current' },
  ],
}
const target = (id: string) => Locator.attr('id', id)

test('collapse retains root and last two steps; expansion waits for parent acceptance', () =>
  Effect.runSync(
    Effect.scoped(
      Effect.gen(function* () {
        const input = { ...props, collapse: 'always' as const }
        const scene = yield* Scene.make(Breadcrumb, input)
        scene
          .expectMount(ObserveBreadcrumb({ count: 5, expanded: false, collapse: 'always' }))
          .expectMount(ObserveFluidHover({ reducedMotion: 'user' }))
          .expect(target('home'))
          .toExist()
          .expect(target('team'))
          .toBeAbsent()
          .expect(target('project'))
          .toBeAbsent()
          .expect(target('reports'))
          .toExist()
          .expect(target('current'))
          .toHaveAttribute('aria-current', 'page')
          .click(target('trail-expand'))
          .emitted(BreadcrumbEvents.ExpandedChanged({ expanded: true }))
          .expect(target('team'))
          .toBeAbsent()
          .props({ ...input, expanded: true })
          .expectMount(ObserveBreadcrumb({ count: 5, expanded: true, collapse: 'always' }))
          .expect(target('team'))
          .toExist()
          .expect(target('trail-expand'))
          .toBeAbsent()
      }),
    ),
  ))

test('reported overflow and truncation produce layout events and native label tooltips', () =>
  Effect.runSync(
    Effect.scoped(
      Effect.gen(function* () {
        const scene = yield* Scene.make(Breadcrumb, props)
        scene
          .expectMount(ObserveFluidHover({ reducedMotion: 'user' }))
          .mounted(
            ObserveBreadcrumb,
            BreadcrumbObservation.Measured({ hiddenCount: 2, truncated: ['current'] }),
          )
          .emitted(BreadcrumbEvents.LayoutChanged({ hiddenCount: 2 }))
          .expect(target('team'))
          .toBeAbsent()
          .expect(target('current'))
          .toHaveAttribute('title', 'Current')
          .mounted(
            ObserveBreadcrumb,
            BreadcrumbObservation.Measured({ hiddenCount: 0, truncated: [] }),
          )
          .emitted(BreadcrumbEvents.LayoutChanged({ hiddenCount: 0 }))
          .expect(target('team'))
          .toExist()
          .expect(target('current'))
          .toHaveAttribute('title', false)
          .click(target('team'))
          .emitted(BreadcrumbEvents.NavigateRequested({ id: 'team' }))
      }),
    ),
  ))

test('SSR keeps a labelled nav, ordered trail, current page and noninteractive hidden measurements', () =>
  Effect.runPromise(
    Effect.gen(function* () {
      const { html } = yield* HtmlServer.renderToHtml(Breadcrumb, {
        ...props,
        collapse: 'never',
        size: 'compact',
        shape: 'sharp',
      })
      expect(html).toContain('aria-label="Breadcrumb"')
      expect(html).toContain('<ol')
      expect(html).toContain('href="/"')
      expect(html).toContain('aria-current="page"')
      expect(html).toContain('data-breadcrumb-measure aria-hidden="true" inert')
      expect(html.match(/id="home"/g)).toHaveLength(1)
      expect(html).toContain('h-6')
      expect(html).toContain('rounded-[1px]')
    }),
  ))
