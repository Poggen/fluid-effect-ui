// Run against native-menu-browser.ts served by Vite; assertions observe the real parent.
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
  'native-menu',
])
function browser(...args: ReadonlyArray<string>) {
  return command(['bunx', '--no-install', 'agent-browser', '--session', session, ...args])
}
function assert(expression: string) {
  if (browser('eval', expression) !== 'true') {
    const state = browser(
      'eval',
      'JSON.stringify({model:document.querySelector("output").textContent,focus:document.activeElement.getAttribute("data-value"),highlighted:[...document.querySelectorAll("[role=option][data-highlighted]")].map(e=>e.getAttribute("data-value"))})',
    )
    throw new Error(`Browser assertion failed: ${expression}\n${state}`)
  }
}
try {
  browser('open', process.env.NATIVE_MENU_PROBE_URL ?? 'http://127.0.0.1:5426')
  browser('find', 'role', 'combobox', 'click', '--name', 'Add filter')
  browser('find', 'role', 'option', 'hover', '--name', 'Owner')
  if (!process.env.NATIVE_MENU_PROBE_URL?.includes('nativeHover')) {
    assert(
      '!document.querySelector("[role=option][data-value=owner]").hasAttribute("data-highlighted") && getComputedStyle(document.querySelector("[role=option][data-value=owner]")).backgroundColor !== "rgba(0, 0, 0, 0)"',
    )
  }
  browser('find', 'role', 'option', 'click', '--name', 'Owner')
  assert(
    'JSON.parse(document.querySelector("output").textContent).value === "owner" && document.querySelector("[role=combobox]").getAttribute("aria-expanded") === "false"',
  )
  browser('find', 'role', 'button', 'click', '--name', 'Accepting')
  browser('find', 'role', 'combobox', 'click', '--name', 'Add filter')
  browser('find', 'role', 'option', 'click', '--name', 'Status')
  assert('JSON.parse(document.querySelector("output").textContent).value === "owner"')
  browser('find', 'role', 'button', 'click', '--name', 'Rejecting')
  browser('focus', '[role=combobox]')
  browser('press', 's')
  assert('JSON.parse(document.querySelector("output").textContent).value === "status"')
  browser('press', 'd')
  assert('JSON.parse(document.querySelector("output").textContent).value === "status"')
  {
    browser('press', 'ArrowDown')
    browser('wait', '--fn', 'document.activeElement.getAttribute("data-value") === "status"')
    browser('press', 'ArrowDown')
    browser('wait', '--fn', 'document.activeElement.getAttribute("aria-disabled") === "true"')
    assert('document.activeElement.hasAttribute("data-highlighted")')
    browser('press', 'Enter')
    assert(
      'JSON.parse(document.querySelector("output").textContent).value === "status" && JSON.parse(document.querySelector("output").textContent).selectOpen',
    )
  }
  browser('press', 'Escape')
  assert(
    'document.activeElement.getAttribute("aria-label") === "Add filter" && !JSON.parse(document.querySelector("output").textContent).selectOpen',
  )
  browser('find', 'role', 'combobox', 'click', '--name', 'Add filter')
  browser('find', 'role', 'button', 'click', '--name', 'Outside')
  assert(
    '!JSON.parse(document.querySelector("output").textContent).selectOpen && document.activeElement.id === "outside"',
  )
  browser('find', 'role', 'button', 'click', '--name', 'Actions')
  browser('press', 'End')
  browser('press', 'Enter')
  assert(
    'JSON.parse(document.querySelector("output").textContent).last === "archive" && !JSON.parse(document.querySelector("output").textContent).menuOpen',
  )
  browser('find', 'role', 'button', 'click', '--name', 'Actions')
  browser('press', 'Escape')
  assert('document.activeElement.getAttribute("aria-label") === "Actions"')
  browser('find', 'role', 'button', 'click', '--name', 'Actions')
  browser('find', 'role', 'button', 'click', '--name', 'Outside')
  assert('!JSON.parse(document.querySelector("output").textContent).menuOpen')
  process.stdout.write(
    'PASS native Select/Dropdown: pointer selection, parent rejection, closed typeahead, disabled selection guard, Escape focus restoration, outside passthrough, Menu End/Enter and dismissal\n',
  )
} finally {
  browser('close')
}
