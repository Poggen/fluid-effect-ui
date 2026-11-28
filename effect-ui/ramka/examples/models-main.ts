import { BrowserHost, Html } from '@effect/ui/html'
import { Effect, Layer, Schema } from 'effect'
import { ModelExamples } from './models.js'
import './styles.css'
import './models-fixture.css'

const App = Html.component({
  name: 'NativeModelsApp',
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) => h.main.children(ModelExamples(h, { key: 'models' })),
})
const root = document.getElementById('root')
if (!root) throw new Error('Missing models app root')
Layer.launch(BrowserHost.mount(App, {}, root)).pipe(Effect.runFork)
