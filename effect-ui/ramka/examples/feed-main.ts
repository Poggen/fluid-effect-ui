import { BrowserHost, Html } from '@effect/ui/html'
import { Effect, Layer, Schema } from 'effect'
import { FeedExample } from './feed.js'
import './styles.css'
import './models-fixture.css'
const App = Html.component({
  name: 'NativeFeedApp',
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) => h.main.children(FeedExample(h, { key: 'feed', props: {} })),
})
const root = document.getElementById('root')
if (!root) throw new Error('Missing feed app root')
Layer.launch(BrowserHost.mount(App, {}, root)).pipe(Effect.runFork)
