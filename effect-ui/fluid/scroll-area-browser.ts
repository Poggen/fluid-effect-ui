import { UiSchema } from '@effect/ui'
import { BrowserHost, Html } from '@effect/ui/html'
import { Effect, Schema } from 'effect'
import { ScrollArea } from './scroll-area.js'
import './native-menu-browser.css'
const Message = UiSchema.TaggedEnum({ Toggle: {} })
const App = Html.component({
  name: 'ScrollAreaProbe',
  model: Schema.Struct({ shown: Schema.Boolean }),
  message: Message,
}).make({
  init: () => ({ shown: true }),
  update: { Toggle: ($) => $.evolve({ shown: !$.model.shown }) },
  view: (h, m) =>
    h.main.class('flex flex-col items-start gap-6 p-8').children(
      h.button.on('click', Message.Toggle()).children('Toggle areas'),
      m.shown &&
        ScrollArea(h, {
          key: 'vertical',
          ariaLabel: 'Vertical records',
          className: 'h-64 w-64 rounded-xl border border-border',
          viewportClassName: 'p-3',
          fade: true,
          dividers: true,
          children: Array.from({ length: 50 }, (_, i) => h.p.class('h-8').children(`Record ${i}`)),
        }),
      m.shown &&
        ScrollArea(h, {
          key: 'horizontal',
          ariaLabel: 'Horizontal records',
          orientation: 'horizontal',
          className: 'h-24 w-64 rounded-xl border border-border',
          children: [
            h.div
              .class('flex w-[1600px]')
              .children(
                Array.from({ length: 25 }, (_, i) =>
                  h.span.class('w-16 shrink-0').children(`Cell ${i}`),
                ),
              ),
          ],
        }),
      m.shown &&
        ScrollArea(h, {
          key: 'small',
          ariaLabel: 'Short records',
          className: 'h-24 w-64',
          children: [h.p.children('Fits')],
        }),
      h.button.children('After'),
    ),
})
const root = document.querySelector('#app')
if (root === null) throw Error('missing app')
Effect.gen(function* () {
  yield* BrowserHost.mountEffect(App, {}, root)
  return yield* Effect.never
}).pipe(Effect.scoped, Effect.runFork)
