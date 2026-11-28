import { basename, resolve } from 'node:path'

const directory = resolve(import.meta.dir, '../../effect-ui/charts')
const engines = [
  'engine',
  'bar-composed-engine',
  'brush-engine',
  'candlestick-engine',
  'choropleth-engine',
  'funnel-engine',
  'gauge-engine',
  'heatmap-engine',
  'legend-engine',
  'live-line-engine',
  'pie-ring-engine',
  'radar-engine',
  'sankey-engine',
  'scatter-engine',
  'sunburst-engine',
]

const result = await Bun.build({
  entrypoints: engines.map((engine) => resolve(directory, `${engine}-entry.ts`)),
  target: 'browser',
  format: 'esm',
  packages: 'external',
  minify: { syntax: true, whitespace: false, identifiers: false },
  plugins: [
    {
      name: 'framework-independent-chart-source',
      setup(build) {
        build.onResolve(
          { filter: /^(?:foldkit(?:\/|$)|@foldkit(?:-visuals)?\/)/u },
          ({ path, importer }) => {
            throw new Error(`Chart runtime must be framework independent: ${importer} → ${path}`)
          },
        )
      },
    },
  ],
})
if (!result.success) throw new AggregateError(result.logs, 'Chart runtime build failed')
if (result.outputs.length !== engines.length) throw new Error('Missing chart runtime output')
for (const artifact of result.outputs) {
  const engine = basename(artifact.path, '-entry.js')
  if (!engines.includes(engine))
    throw new Error(`Unexpected chart runtime output: ${artifact.path}`)
  await Bun.write(
    resolve(directory, `${engine}.js`),
    '// Built from shared Bklit TypeScript geometry, drawing and scoped lifecycles. MIT; see NOTICE.\n' +
      (await artifact.text()),
  )
}
