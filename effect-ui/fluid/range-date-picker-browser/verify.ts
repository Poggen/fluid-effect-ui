function command(args: ReadonlyArray<string>) {
  const result = Bun.spawnSync([...args], { stdout: 'pipe', stderr: 'pipe' })
  const stdout = new TextDecoder().decode(result.stdout).trim()
  const stderr = new TextDecoder().decode(result.stderr).trim()
  if (result.exitCode !== 0) throw new Error(stderr || stdout)
  return stdout
}
const session = command([
  'bunx',
  '--no-install',
  'agent-browser',
  'session',
  'id',
  '--scope',
  'worktree',
  '--prefix',
  'range-date-picker',
])
function browser(...args: ReadonlyArray<string>) {
  return command(['bunx', '--no-install', 'agent-browser', '--session', session, ...args])
}
function check(expression: string) {
  if (browser('eval', expression) !== 'true') throw new Error(expression)
}
const state = 'JSON.parse(document.querySelector("output").textContent)'
const date = (day: string) => `[data-date="2026-11-${day}"]:not(:disabled)`
const open = () => browser('click', '#period')
try {
  browser('open', process.env.RANGE_DATE_PICKER_URL ?? 'http://127.0.0.1:5444')
  browser('focus', '#period')
  browser('press', 'Enter')
  browser(
    'wait',
    '--fn',
    'document.activeElement.closest("[data-slot=date-picker-popup]") !== null',
  )
  browser('click', date('12'))
  check('document.querySelector("[data-slot=date-picker-apply]").disabled')
  browser('click', date('15'))
  check(
    `${state}.start === '2026-11-01' && ${state}.count === 0 && !document.querySelector('[data-slot=date-picker-apply]').disabled`,
  )
  browser('click', '[data-slot=date-picker-cancel]')
  check(`${state}.open === false && ${state}.count === 0 && document.activeElement.id === 'period'`)
  open()
  check('document.querySelectorAll("[data-selected]").length === 7')
  browser('click', date('12'))
  browser('focus', date('12'))
  browser('press', 'ArrowRight')
  browser('press', 'Enter')
  browser('focus', '[data-slot=date-picker-apply]')
  browser('press', 'Enter')
  check(
    `${state}.start === '2026-11-12' && ${state}.end === '2026-11-13' && ${state}.count === 1 && ${state}.open === false && document.activeElement.id === 'period'`,
  )
  open()
  browser('click', date('16'))
  browser('click', date('18'))
  browser('press', 'Escape')
  check(`${state}.open === false && ${state}.count === 1 && document.activeElement.id === 'period'`)
  open()
  browser('click', date('16'))
  browser('press', 'Escape')
  check(
    `${state}.open === true && !document.querySelector('[data-slot=date-picker-apply]').disabled`,
  )
  browser('press', 'Escape')
  check(`${state}.open === false && ${state}.count === 1`)
  open()
  browser('click', '[data-preset=week]')
  check(`${state}.count === 1 && ${state}.start === '2026-11-12'`)
  browser('click', '#outside')
  check(
    `${state}.open === false && ${state}.count === 1 && document.activeElement.id === 'outside'`,
  )
  browser('click', '#reject')
  open()
  browser('click', '[data-preset=week]')
  browser('click', '[data-slot=date-picker-apply]')
  check(`${state}.open === false && ${state}.start === '2026-11-12' && ${state}.count === 1`)
  browser('click', '#reject')
  open()
  browser('click', '[data-preset=week]')
  browser('click', '[data-slot=date-picker-apply]')
  check(`${state}.start === '2026-11-21' && ${state}.end === '2026-11-27' && ${state}.count === 2`)
  open()
  browser('click', '#external')
  open()
  check('document.querySelector("h2:not(.sr-only)").textContent === "October 2026"')
  browser(
    'screenshot',
    new URL('../../../.audit/range-date-picker-native.png', import.meta.url).pathname,
    '--full',
  )
  process.stdout.write(
    'PASS: production range picker mouse/keyboard draft, Cancel/Apply, Escape/outside, focus return, presets, parent rejection, external resync\n',
  )
} finally {
  browser('close')
}
