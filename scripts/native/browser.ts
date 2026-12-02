import { setTimeout } from 'node:timers/promises'

const port = process.env.SHOWCASE_PORT ?? '5399'
const host = process.env.SHOWCASE_HOST ?? '127.0.0.1'
const server = Bun.spawn(
  ['bun', 'run', '--cwd', 'effect-ui/showcase', 'start', '--host', host, '--port', port],
  { stdin: 'ignore', stdout: 'inherit', stderr: 'inherit' },
)
const origin = `http://${host}:${port}`
try {
  let ready = false
  for (let attempt = 0; attempt < 100; attempt++) {
    if (server.exitCode !== null) throw new Error('Showcase server exited before becoming ready')
    try {
      ready = (await fetch(origin)).ok
    } catch {
      // The production server is still starting.
    }
    if (ready) break
    await setTimeout(100)
  }
  if (!ready) throw new Error('Showcase server did not become ready')
  for (const script of [
    'verify-first-action.mjs',
    'verify-showcase.mjs',
    'verify-chart-guides.mjs',
    'verify-responsive-bars.mjs',
    'verify-responsive-shell.mjs',
    'verify-appearance.mjs',
    'verify-tabs.mjs',
    'verify-fluid-interactions.mjs',
    'verify-code-motion.mjs',
    'verify-ramka-routes.mjs',
    'verify-style-noops.mjs',
  ]) {
    const child = Bun.spawn(['node', `scripts/native/${script}`, origin], {
      stdin: 'ignore',
      stdout: 'inherit',
      stderr: 'inherit',
    })
    if ((await child.exited) !== 0) throw new Error(`${script} failed`)
  }
} finally {
  server.kill()
  await server.exited
}
