import { setTimeout } from 'node:timers/promises'

const server = Bun.spawn(['bun', 'run', '--cwd', 'effect-ui/showcase', 'start'], {
  stdin: 'ignore',
  stdout: 'inherit',
  stderr: 'inherit',
})
const origin = 'http://127.0.0.1:5399'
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
    'verify-showcase.mjs',
    'verify-responsive-shell.mjs',
    'verify-appearance.mjs',
    'verify-fluid-interactions.mjs',
    'verify-ramka-routes.mjs',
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
