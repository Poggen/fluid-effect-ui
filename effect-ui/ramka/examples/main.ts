import { BrowserHost, Html } from '@effect/ui/html'
import { Effect, Layer, Schema } from 'effect'
import { PhotoExamples, photoEnvironmentLayer } from './photos.js'
import './styles.css'
const App = Html.component({
  name: 'NativePhotosApp',
  model: Schema.Null,
  message: Schema.Never,
}).make({
  init: () => null,
  update: ($) => $.model,
  view: (h) => h.main.children(PhotoExamples(h, { key: 'photos', props: {} })),
})
const root = document.getElementById('root')
if (!root) throw new Error('Missing photo app root')
Layer.launch(BrowserHost.mount(App, {}, root)).pipe(
  Effect.provide(photoEnvironmentLayer),
  Effect.runFork,
)
