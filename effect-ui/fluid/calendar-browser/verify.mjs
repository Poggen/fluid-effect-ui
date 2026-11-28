import { spawnSync } from 'node:child_process'
const sessionResult = spawnSync(
  'bunx',
  [
    '--no-install',
    'agent-browser',
    'session',
    'id',
    '--scope',
    'worktree',
    '--prefix',
    'native-calendar',
  ],
  { encoding: 'utf8' },
)
if (sessionResult.status !== 0) throw new Error(sessionResult.stderr)
const session = sessionResult.stdout.trim()
function browser(...args) {
  const r = spawnSync('bunx', ['--no-install', 'agent-browser', '--session', session, ...args], {
    encoding: 'utf8',
  })
  if (r.status !== 0) throw new Error(r.stderr || r.stdout)
  return r.stdout.trim()
}
function check(expression) {
  if (browser('eval', expression) !== 'true') throw new Error(expression)
}
const state = 'JSON.parse(document.querySelector("output").textContent)'
try {
  browser('open', process.env.CALENDAR_PROBE_URL ?? 'http://127.0.0.1:5443')
  check(
    'document.querySelectorAll("#single [tabindex=\\"0\\"]").length === 1 && document.querySelectorAll("#range [tabindex=\\"0\\"]").length === 1',
  )
  browser('click', '#single [data-date="2026-11-16"]')
  check(`${state}.date === '2026-11-16'`)
  browser('focus', '#single [data-date="2026-11-16"]')
  browser('press', 'ArrowRight')
  check('document.activeElement.getAttribute("data-date") === "2026-11-17"')
  browser('press', 'PageDown')
  browser('wait', '--fn', 'document.activeElement.getAttribute("data-date") === "2026-12-17"')
  check(`${state}.month === '2026-12-01'`)
  browser('click', '#single button[aria-label="Previous month"]')
  browser('click', '#single [data-date="2026-11-20"]')
  check(`${state}.date === '2026-11-16'`)
  browser('click', '#range [data-date="2026-11-12"]:not(:disabled)')
  browser('hover', '#range [data-date="2026-11-15"]:not(:disabled)')
  check('document.querySelectorAll("#range [data-in-range]").length === 4')
  browser('click', '#range [data-date="2026-11-15"]:not(:disabled)')
  check(`${state}.range.start === '2026-11-12' && ${state}.range.end === '2026-11-15'`)
  browser('click', '#reject')
  browser('click', '#single [data-date="2026-11-18"]')
  check(`${state}.date === '2026-11-16'`)
  browser('click', '#reject')
  browser('find', 'role', 'button', 'click', '--name', 'Choose departure')
  browser('wait', '--fn', 'document.activeElement.closest("[role=dialog]") !== null')
  browser('press', 'Escape')
  check(
    `${state}.open === false && document.activeElement.getAttribute('aria-label') === 'Choose departure'`,
  )
  browser('find', 'role', 'button', 'click', '--name', 'Choose departure')
  browser('click', '[role=dialog] [data-date="2026-11-19"]')
  check(
    `${state}.date === '2026-11-19' && ${state}.open === false && document.activeElement.getAttribute('aria-label') === 'Choose departure'`,
  )
  browser('find', 'role', 'button', 'click', '--name', 'Choose departure')
  browser('click', '#outside')
  check(`${state}.open === false && document.activeElement.id === 'outside'`)
  browser(
    'screenshot',
    new URL('../../../.audit/calendar-native.png', import.meta.url).pathname,
    '--full',
  )
  process.stdout.write('PASS: production calendar/range/date-picker browser assertions\n')
} finally {
  browser('close')
}
