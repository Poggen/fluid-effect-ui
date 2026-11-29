import { spawnSync } from 'node:child_process'
const cwd = import.meta.dirname
function command(...args) {
  const r = spawnSync('bunx', ['--no-install', 'agent-browser', ...args], { cwd, encoding: 'utf8' })
  if (r.status !== 0) throw new Error(r.stderr || r.stdout)
  return r.stdout.trim()
}
const session = command('session', 'id', '--scope', 'worktree', '--prefix', 'combo-context')
const b = (...args) => command('--session', session, ...args)
let assertions = 0
function assert(expression) {
  b('wait', '--fn', expression)
  if (b('eval', expression) !== 'true') throw new Error(expression)
  assertions++
}
const state = 'JSON.parse(document.querySelector("output").textContent)'
try {
  b('open', process.env.COMBOBOX_PROBE_URL ?? 'http://127.0.0.1:5432/combobox-browser.html')
  b('find', 'role', 'combobox', 'click', '--name', 'Fruit')
  b('press', 'ArrowDown')
  assert(
    'document.activeElement.getAttribute("role") === "combobox" && !!document.activeElement.getAttribute("aria-activedescendant")',
  )
  b('press', 'ArrowDown')
  b('press', 'Enter')
  assert(`${state}.values.length === 0`)
  b('press', 'ArrowUp')
  b('press', 'Enter')
  assert(`${state}.values.join() === "apple"`)
  b('find', 'role', 'option', 'click', '--name', 'Pear', '--exact')
  assert(
    `${state}.values.join() === "apple,pear" && document.querySelectorAll("[data-combo-chip]").length === 2`,
  )
  b('find', 'role', 'combobox', 'fill', '--name', 'Fruit', 'ban')
  assert(`${state}.text === "ban" && document.querySelectorAll("[role=option]").length === 1`)
  b('press', 'ArrowDown')
  b('press', 'Enter')
  assert(`${state}.values.includes("banana") && ${state}.text === ""`)
  // A filtered pick closes the list. Exercise Escape while the list is open before chip navigation.
  b('press', 'ArrowDown')
  assert(`${state}.open`)
  b('press', 'Escape')
  assert(`!${state}.open && document.activeElement.getAttribute("role") === "combobox"`)
  b('press', 'ArrowLeft')
  assert('document.activeElement.getAttribute("data-combo-chip") === "banana"')
  b('press', 'Delete')
  assert(
    `!${state}.values.includes("banana") && document.activeElement.getAttribute("role") === "combobox"`,
  )
  b('press', 'Backspace')
  assert(`${state}.values.join() === "apple"`)
  b('find', 'role', 'button', 'click', '--name', 'Accepting')
  b('find', 'role', 'combobox', 'click', '--name', 'Fruit')
  b('find', 'role', 'option', 'click', '--name', 'Banana')
  assert(`${state}.values.join() === "apple"`)
  b('press', 'Escape')
  b('find', 'role', 'button', 'click', '--name', 'Rejecting')
  b('find', 'role', 'button', 'click', '--name', 'Clear selection')
  assert(`${state}.values.length === 0`)
  b('focus', '[aria-label="File actions"]')
  b('press', 'Shift+F10')
  assert(`${state}.menuOpen && document.activeElement.getAttribute("role") === "menuitem"`)
  b('press', 'End')
  b('press', 'Enter')
  assert(`${state}.action === "delete" && !${state}.menuOpen`)
  b('focus', '[aria-label="File actions"]')
  b('press', 'Shift+F10')
  b('press', 'Escape')
  assert(
    `!${state}.menuOpen && document.activeElement.getAttribute("aria-label") === "File actions"`,
  )
  b(
    'wait',
    '--fn',
    '(document.querySelector("[data-fluid-context-menu-panel]")?.getClientRects().length ?? 0) === 0',
  )
  b('hover', '[aria-label="File actions"]')
  b('mouse', 'down', 'right')
  b('mouse', 'up', 'right')
  assert(`${state}.menuOpen`)
  b('find', 'role', 'menuitem', 'click', '--name', 'Rename')
  assert(`${state}.action === "rename" && !${state}.menuOpen`)
  b('screenshot', `${cwd}/../../.audit/effect-ui-migration/combobox-context-menu.png`)
  process.stdout.write(
    JSON.stringify({
      assertions,
      result: 'passed',
      url: process.env.COMBOBOX_PROBE_URL ?? 'http://127.0.0.1:5432/combobox-browser.html',
    }) + '\n',
  )
} finally {
  b('close')
}
