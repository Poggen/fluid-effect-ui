import { BrowserHost, Html } from '@effect/ui/html'
import { Effect, Layer, Schema } from 'effect'
import { EditorialExamples } from './editorial.js'
import './styles.css'
const App = Html.component({
  name: 'NativeEditorialApp',
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) => h.main.children(EditorialExamples(h, { key: 'editorial', props: {} })),
})
const root = document.getElementById('root')
if (!root) throw new Error('Missing editorial app root')
Layer.launch(BrowserHost.mount(App, {}, root)).pipe(Effect.runFork)
