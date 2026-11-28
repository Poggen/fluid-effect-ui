import { describe, expect, test } from 'bun:test'
import { Html, HtmlServer } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { Window } from 'happy-dom'
import { LegendBrowserApp } from './legend-browser-app'
import { BarLoadingSkeleton } from './bar-skeleton'
import { SeriesPointMarker } from './series-point-marker'
import { TooltipBox } from './tooltip-box'
import { barSkeletonRects } from '../chart-core/kit/loading/sweep-geometry'

describe('native public chart primitives SSR', () => {
  test('frozen source SSR and native SSR have equivalent legend recipes, semantic DOM and skeleton SVG', () =>
    Effect.runPromise(
      Effect.gen(function* () {
        const source = yield* Effect.promise(() =>
          Bun.file(new URL('./legend-baseline.html', import.meta.url)).text(),
        )
        const native = yield* HtmlServer.renderToHtml(LegendBrowserApp, {})
        const left = new Window(),
          right = new Window()
        left.document.body.innerHTML = source
        right.document.body.innerHTML = native.html
        const snapshot = (document: Window['document'], selector: string) => {
          const root = document.querySelector(selector)
          return root === null
            ? null
            : [root, ...root.querySelectorAll('*')].map((element) => ({
                tag: element.tagName,
                attrs: [...element.attributes]
                  .map((attr) => [
                    attr.name,
                    attr.name === 'class'
                      ? (attr.value ?? '').split(/\s+/).sort().join(' ')
                      : attr.name === 'style'
                        ? element
                            .getAttribute('style')
                            ?.replace(/\s*([:;])\s*/g, '$1')
                            .replace(/;$/, '')
                        : attr.value,
                  ])
                  .sort(([a], [b]) => String(a).localeCompare(String(b))),
                text: [...element.childNodes]
                  .filter((node) => node.nodeType === 3)
                  .map((node) => node.textContent)
                  .join(''),
              }))
        }
        for (const id of ['basic', 'progress', 'custom', 'composable', 'bars'])
          expect(snapshot(right.document, '#' + id)).toEqual(snapshot(left.document, '#' + id))
        yield* Effect.promise(() => left.happyDOM.close())
        yield* Effect.promise(() => right.happyDOM.close())
      }),
    ))
  test('legend variants preserve labels, progress semantics and custom caller metadata without a DOM', () =>
    Effect.runPromise(
      Effect.gen(function* () {
        const { html } = yield* HtmlServer.renderToHtml(LegendBrowserApp, {})
        const window = new Window()
        window.document.body.innerHTML = html
        expect(
          [...window.document.querySelectorAll('#basic button')].map((x) =>
            x.getAttribute('aria-label'),
          ),
        ).toEqual(['Revenue', 'Costs'])
        expect(window.document.querySelector('#custom')?.textContent).toBe(
          'retained metadatacost metadata',
        )
        expect(
          [...window.document.querySelectorAll('#progress [role=progressbar]')].map((x) => [
            x.getAttribute('aria-valuenow'),
            x.getAttribute('aria-valuemax'),
            x.getAttribute('aria-labelledby'),
          ]),
        ).toEqual([
          ['1200', '2000', 'progress-progress-label-0'],
          ['800', '2000', 'progress-progress-label-1'],
        ])
        expect(
          window.document.querySelector('#composable button')?.getAttribute('aria-label'),
        ).toBe('Inspect Revenue')
        expect(window.document.querySelector('#profit-loss')?.textContent).toBe('ProfitLoss')
        yield* Effect.promise(() => window.happyDOM.close())
      }),
    ))
  test('SVG skeleton adapter retains checked source geometry for bottom/center/reduced/zero variants', () =>
    Effect.runPromise(
      Effect.gen(function* () {
        for (const baseline of ['bottom', 'center'] as const)
          for (const reducedMotion of [false, true])
            for (const innerWidth of [0, 400]) {
              const props = {
                id: 'skeleton',
                innerWidth,
                innerHeight: 140,
                baseline,
                initialReducedMotion: reducedMotion,
                backgroundOpacity: 0.1,
              }
              const Fixture = Html.component({
                name: 'SkeletonSSR',
                model: Schema.Void,
                message: Schema.Never,
              }).make({
                init: () => undefined,
                update: ($) => $.model,
                view: (h) => h.svg.children(BarLoadingSkeleton(h, { key: 'skeleton', props })),
              })
              const { html } = yield* HtmlServer.renderToHtml(Fixture, {})
              const window = new Window()
              window.document.body.innerHTML = html
              const rects = [...window.document.querySelectorAll('#skeleton > g > rect')]
              expect(
                rects.map((r) =>
                  ['x', 'y', 'width', 'height'].map((name) => Number(r.getAttribute(name))),
                ),
              ).toEqual(
                (barSkeletonRects(props, 0) ?? []).map((r) => [r.x, r.y, r.width, r.height]),
              )
              expect(window.document.querySelector('mask') !== null).toBe(
                innerWidth > 0 && !reducedMotion,
              )
              yield* Effect.promise(() => window.happyDOM.close())
            }
      }),
    ))
  test('marker preserves outline/core/ring order and signed-zero/NaN entrance tokens; tooltip style keeps source numeric CSS units', () =>
    Effect.runPromise(
      Effect.gen(function* () {
        const Fixture = Html.component({
          name: 'PrimitiveSSR',
          model: Schema.Void,
          message: Schema.Never,
        }).make({
          init: () => undefined,
          update: ($) => $.model,
          view: (h) =>
            h.div.children(
              h.svg.children(
                SeriesPointMarker(h, {
                  dataKey: 'revenue',
                  index: -0,
                  cx: 24,
                  cy: 48,
                  revealDelay: 0,
                  revealEpoch: Number.NaN,
                  enterDuration: 0.4,
                  fill: 'red',
                  outlineWidth: 2,
                  outlineColor: 'blue',
                }),
              ),
              TooltipBox(h, {
                id: 'tooltip',
                containerId: 'container',
                x: 0,
                y: 0,
                containerWidth: 400,
                containerHeight: 200,
                visible: false,
                panelStyle: { padding: 12, opacity: 0.8, transformOrigin: 'right top' },
                children: [h.strong.children('Retained tooltip content')],
              }),
            ),
        })
        const { html } = yield* HtmlServer.renderToHtml(Fixture, {})
        const window = new Window()
        window.document.body.innerHTML = html
        expect(
          [...window.document.querySelectorAll('circle')].map((x) => x.getAttribute('r')),
        ).toEqual(['10', '5', '8'])
        expect(window.document.querySelector('g')?.getAttribute('transform')).toBe(
          'translate(24, 48)',
        )
        expect(
          JSON.parse(
            window.document
              .querySelector('[data-bkm-series-point-enter]')
              ?.getAttribute('data-bkm-series-point-enter') ?? '',
          ),
        ).toEqual(['revenue', '-0', 'NaN', '0', '0.4', '2'])
        expect(
          window.document.querySelector('.ts-chart-tooltip__body')?.getAttribute('style'),
        ).toBe('padding:12px;opacity:0.8')
        expect(
          window.document
            .querySelector('.ts-chart-tooltip__body')
            ?.getAttribute('data-bkm-tooltip-transform-origin'),
        ).toBe('right top')
        expect(window.document.querySelector('#tooltip')?.hasAttribute('hidden')).toBe(true)
        yield* Effect.promise(() => window.happyDOM.close())
      }),
    ))
})
