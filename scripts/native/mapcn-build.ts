import { rename } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { buildMapcnRegistry } from './mapcn-registry'

const project = fileURLToPath(new URL('../..', import.meta.url))
const output = resolve(process.argv[2] ?? process.env.SHOWCASE_OUT_DIR ?? 'effect-ui/showcase/dist')
const build = Bun.spawn(['bun', 'run', 'build'], {
  cwd: join(project, 'effect-ui/mapcn'),
  env: { ...process.env, MAPCN_OUT_DIR: join(output, 'mapcn') },
  stdout: 'inherit',
  stderr: 'inherit',
})
if ((await build.exited) !== 0) throw new Error('Mapcn showcase build failed')
await rename(join(output, 'mapcn/index.html'), join(output, 'mapcn.html'))
console.log(JSON.stringify(buildMapcnRegistry(output), null, 2))
