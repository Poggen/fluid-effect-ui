import { BrowserHost, Html } from '@effect/ui/html'
import { Effect, Layer, Schema } from 'effect'
import { Maximize } from '../../src/index.js'
import '../../src/styles.css'

const Fixture = Html.component({
  name: 'RamkaMaximizeFixture',
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) =>
    Maximize(h, {
      key: 'stable-chart',
      props: { id: 'fixture-chart', label: 'Revenue chart' },
      view: (m) =>
        m.root(h.div).children(
          h.h1.children('Native Ramka Maximize ownership fixture'),
          m.trigger(h.button).children('Maximize'),
          m.content(h.dialog).children(
            m.close(h.button).children('Close'),
            m.stage(h.div).children(
              h.div
                .id('stable-chart-content')
                .attr(
                  'style',
                  'height:280px;background:#99b7ff;padding:20px;box-sizing:border-box;',
                )
                .children(
                  h.label.children(
                    'Chart selection ',
                    h.input.attr('aria-label', 'Chart selection').value('retained'),
                  ),
                ),
            ),
          ),
        ),
    }),
})
const root = document.getElementById('root')
if (!root) throw new Error('Missing fixture root')
Layer.launch(BrowserHost.mount(Fixture, {}, root)).pipe(Effect.runFork)
