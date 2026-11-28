import { spawnSync } from 'node:child_process'
const cwd = import.meta.dirname
const session = 'command-native-oss'
const b = (...args) => {
  const r = spawnSync('bunx', ['--no-install', 'agent-browser', '--session', session, ...args], {
    cwd,
    encoding: 'utf8',
  })
  if (r.status !== 0) throw new Error(r.stderr || r.stdout)
  return r.stdout.trim()
}
let assertions = 0
const state = 'JSON.parse(document.querySelector("output").textContent)'
function assert(expr) {
  b('wait', '--fn', expr)
  if (b('eval', expr) !== 'true') throw new Error(expr)
  assertions++
}
try {
  b('open', 'http://127.0.0.1:5472/command-menu-browser.html')
  b('press', 'Control+k')
  assert('document.activeElement.getAttribute("role") === "combobox"')
  assert(
    'document.querySelector("[data-command-input-group]").getBoundingClientRect().height === 48',
  )
  assert('document.querySelector("[role=option]").getBoundingClientRect().height === 36')
  assert(
    'getComputedStyle(document.querySelector("[role=listbox]")).paddingTop === "4px" && getComputedStyle(document.querySelector("[role=listbox]")).gap === "4px"',
  )
  b('press', 'ArrowDown')
  b('press', 'ArrowDown')
  assert('document.activeElement.getAttribute("aria-activedescendant") !== null')
  b('press', 'Enter')
  assert(`${state}.picked === "" && ${state}.open`)
  b('press', 'ArrowUp')
  b('press', 'Enter')
  assert(`${state}.picked === "overview" && !${state}.open`)
  assert('document.activeElement.textContent === "Search commands"')
  b('find', 'role', 'button', 'click', '--name', 'Search commands')
  b('find', 'role', 'combobox', 'fill', '--name', 'Search commands', 'team members')
  assert(
    `${state}.query === "team members" && document.querySelectorAll("[role=option]").length === 1`,
  )
  b('press', 'ArrowDown')
  b('press', 'Enter')
  assert(`${state}.picked === "people" && !${state}.open`)
  b('find', 'role', 'button', 'click', '--name', 'Search commands')
  b('find', 'role', 'combobox', 'fill', '--name', 'Search commands', 'zzzzzz')
  assert(
    'document.querySelectorAll("[role=option]").length === 0 && document.querySelector("[data-fluid-empty-results]").textContent === "No results found."',
  )
  b('press', 'Escape')
  assert(`!${state}.open && document.activeElement.textContent === "Search commands"`)
  b('find', 'role', 'button', 'click', '--name', 'Search commands')
  b('press', 'Tab')
  assert('document.querySelector("[data-fluid-command-dialog]").contains(document.activeElement)')
  b('mouse', 'move', '5', '5')
  b('mouse', 'down')
  b('mouse', 'up')
  assert(`!${state}.open`)
  b('find', 'role', 'button', 'click', '--name', 'Accepting')
  b('find', 'role', 'button', 'click', '--name', 'Search commands')
  assert(`!${state}.open`)
  b('find', 'role', 'button', 'click', '--name', 'Rejecting')
  b('find', 'role', 'button', 'click', '--name', 'Search commands')
  assert(
    'getComputedStyle(document.querySelector("[data-fluid-command-dialog]")).transitionDuration === "0s"',
  )
  b('press', 'Control+k')
  assert(`!${state}.open`)
  b('press', 'Control+k')
  assert(`${state}.open`)
  b('screenshot', `${cwd}/../../.audit/effect-ui-migration/command-menu.png`)
  process.stdout.write(
    JSON.stringify(
      { assertions, result: 'passed', browser: 'Chromium', production: true },
      null,
      2,
    ) + '\n',
  )
} finally {
  b('close')
}
