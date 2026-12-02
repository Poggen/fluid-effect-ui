import assert from 'node:assert/strict'
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { chromium, expect, webkit } from '@playwright/test'
import { build, preview } from 'vite'

const directory = dirname(fileURLToPath(import.meta.url))
const packageRoot = resolve(directory, '../..')
const output = resolve(process.argv[2] ?? join(packageRoot, '.verification/layer-stacking'))
await mkdir(output, { recursive: true })

const fixture = `
import { Component, Mount, UiSchema } from '@effect/ui'
import { Html, BrowserHost } from '@effect/ui/html'
import { Effect, Layer, Schema } from 'effect'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url'
import { Map, provideMap } from '/src/map.ts'
import { MapSession } from '/src/runtime.ts'
import { MapLayer } from '/src/layers/index.ts'
import '/demo/styles.css'
const Probe = Mount.make('LayerProof/Map', {}, () => Effect.gen(function* () {
  const { map } = yield* (yield* MapSession).ready
  window.layerProofMap = map
  window.mapErrors = []
  const listener = ({ error }) => window.mapErrors.push(error.message)
  map.on('error', listener)
  yield* Effect.addFinalizer(() => Effect.sync(() => map.off('error', listener)))
  return Component.noop
}))
const Message = UiSchema.TaggedEnum({ Below: {}, Above: {}, Theme: {} })
const data = { type: 'FeatureCollection', features: [{ type: 'Feature', properties: {}, geometry: { type: 'Point', coordinates: [0,0] } }] }
const style = (color) => ({ version: 8, sources: {}, layers: [{ id: 'background', type: 'background', paint: { 'background-color': color } }] })
const App = provideMap(Html.component({ name: 'LayerProof', model: Schema.Struct({ below: Schema.Boolean, dark: Schema.Boolean }), message: Message }).make({
  init: () => ({ below: false, dark: false }),
  update: { Below: ($) => ({ ...$.model, below: true }), Above: ($) => ({ ...$.model, below: false }), Theme: ($) => ({ ...$.model, dark: !$.model.dark }) },
  view: (h, model) => h.div.children(
    h.button.on('click', Message.Below()).children('Put below'),
    h.button.on('click', Message.Above()).children('Put above'),
    h.button.on('click', Message.Theme()).children('Swap style'),
    h.span.onMount(Probe()),
    Map(h, { key: 'proof', workerUrl, center: [0,0], zoom: 2, theme: model.dark ? 'dark' : 'light', styles: { light: style('#eeeeee'), dark: style('#222222') }, className: 'h-96 w-full', children: [
      MapLayer(h, { key: 'anchor', source: { type: 'geojson', data }, layer: { type: 'circle', paint: { 'circle-color': '#0000ff', 'circle-radius': 50 } } }),
      MapLayer(h, { key: 'owned', source: { type: 'geojson', data }, layer: { type: 'circle', paint: { 'circle-color': '#ff0000', 'circle-radius': 30 } }, ...(model.below ? { beforeId: 'mapcn-layer-anchor' } : {}) }),
    ] }),
  ),
}))
Layer.launch(BrowserHost.mount(App, {}, document.getElementById('app'))).pipe(Effect.runFork)
`

const outDir = join(output, 'build')
const built = await build({
  root: packageRoot,
  configFile: join(packageRoot, 'vite.config.ts'),
  build: { outDir, emptyOutDir: true, rollupOptions: { input: '/layer-proof.js' } },
  plugins: [
    {
      name: 'mapcn-layer-proof',
      enforce: 'pre',
      resolveId(id) {
        return id.endsWith('/layer-proof.js') ? '\0layer-proof.js' : undefined
      },
      load(id) {
        return id === '\0layer-proof.js' ? fixture : undefined
      },
    },
  ],
})
assert.ok(!Array.isArray(built) && 'output' in built)
const entry = built.output.find((file) => file.type === 'chunk' && file.isEntry)
assert.ok(entry)
const css = built.output.filter((file) => file.type === 'asset' && file.fileName.endsWith('.css'))
await writeFile(
  join(outDir, 'layer-proof.html'),
  `<!doctype html><html><head>${css.map((file) => `<link rel="stylesheet" href="/mapcn/${file.fileName}">`).join('')}</head><body><main id="app"></main><script type="module" src="/mapcn/${entry.fileName}"></script></body></html>`,
)
const server = await preview({
  root: packageRoot,
  configFile: join(packageRoot, 'vite.config.ts'),
  build: { outDir },
  preview: { host: '127.0.0.1', port: 0, open: false },
})
const address = server.httpServer.address()
assert.ok(address && typeof address === 'object')
const url = `http://127.0.0.1:${address.port}/mapcn/layer-proof.html`
const receipts = []
try {
  for (const { engine, launcher, options } of [
    {
      engine: 'Chromium',
      launcher: chromium,
      options: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
    },
    { engine: 'WebKit', launcher: webkit, options: {} },
  ]) {
    const browser = await launcher.launch(options)
    try {
      const page = await browser.newPage({ viewport: { width: 900, height: 600 } })
      const errors = []
      page.on('pageerror', (error) => errors.push(error.message))
      await page.goto(url)
      await page.waitForFunction(
        () =>
          window.layerProofMap?.getLayer('mapcn-layer-owned') &&
          window.layerProofMap.isStyleLoaded(),
      )
      const order = () =>
        page.evaluate(() =>
          window.layerProofMap.getLayersOrder().filter((id) => id.startsWith('mapcn-layer-')),
        )
      await expect.poll(order).toEqual(['mapcn-layer-anchor', 'mapcn-layer-owned'])
      await page.evaluate(() => {
        window.savedSource = window.layerProofMap.getSource('mapcn-source-owned')
        window.savedLayer = window.layerProofMap.getLayer('mapcn-layer-owned')
      })
      await page.getByRole('button', { name: 'Put below' }).click()
      await expect.poll(order).toEqual(['mapcn-layer-owned', 'mapcn-layer-anchor'])
      assert.equal(
        await page.evaluate(
          () =>
            window.savedSource === window.layerProofMap.getSource('mapcn-source-owned') &&
            window.savedLayer === window.layerProofMap.getLayer('mapcn-layer-owned'),
        ),
        true,
      )
      await page.getByRole('button', { name: 'Put above' }).click()
      await expect.poll(order).toEqual(['mapcn-layer-anchor', 'mapcn-layer-owned'])
      assert.equal(
        await page.evaluate(
          () =>
            window.savedSource === window.layerProofMap.getSource('mapcn-source-owned') &&
            window.savedLayer === window.layerProofMap.getLayer('mapcn-layer-owned'),
        ),
        true,
      )
      await page.getByRole('button', { name: 'Swap style' }).click()
      await page.waitForFunction(
        () =>
          window.layerProofMap.isStyleLoaded() &&
          window.layerProofMap.getPaintProperty('background', 'background-color') === '#222222',
      )
      await expect.poll(order).toEqual(['mapcn-layer-anchor', 'mapcn-layer-owned'])
      const rendered = await page.evaluate(() =>
        window.layerProofMap
          .queryRenderedFeatures(undefined, { layers: ['mapcn-layer-owned', 'mapcn-layer-anchor'] })
          .map((feature) => feature.layer.id)
          .sort(),
      )
      assert.deepEqual(rendered, ['mapcn-layer-anchor', 'mapcn-layer-owned'])
      assert.deepEqual(await page.evaluate(() => window.mapErrors), [])
      assert.deepEqual(errors, [])
      await page.screenshot({ path: join(output, `${engine}-restored.png`) })
      receipts.push({
        engine,
        reorderBothDirections: true,
        sourceRetained: true,
        layerRetained: true,
        restoredRenderedFeatures: rendered,
        errors,
      })
      console.log(JSON.stringify(receipts.at(-1)))
    } finally {
      await browser.close()
    }
  }
} finally {
  await writeFile(join(output, 'receipt.json'), JSON.stringify(receipts, null, 2) + '\n')
  await new Promise((resolveClose, rejectClose) =>
    server.httpServer.close((error) => (error ? rejectClose(error) : resolveClose())),
  )
}
