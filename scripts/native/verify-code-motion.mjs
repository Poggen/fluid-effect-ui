import assert from 'node:assert/strict'
import { chromium, expect, webkit } from '@playwright/test'

const origin = process.argv[2] ?? 'http://127.0.0.1:5399'

async function go(page, path) {
  await page.goto(new URL(path, origin).href)
  await page.locator('#app[data-adopted]').waitFor()
}

async function tokenColor(code, token) {
  const span = code.getByText(token, { exact: true }).first()
  await expect(span).toBeVisible({ timeout: 5000 })
  return span.evaluate((element) => getComputedStyle(element).color)
}

async function codeHighlighting(page) {
  let loadedHighlighter = false
  page.on('request', (request) => {
    if (/\/assets\/code-highlighter-[^/]+\.js$/u.test(new URL(request.url()).pathname)) {
      loadedHighlighter = true
    }
  })
  await go(page, '/')
  assert.equal(loadedHighlighter, false)
  await go(page, '/components/button')
  const playground = page.getByRole('region', { name: 'Playground', exact: true })
  await expect(playground.locator('code')).toHaveCount(0)
  assert.equal(loadedHighlighter, false)
  await playground.getByRole('tab', { name: 'Code', exact: true }).click()
  await expect(playground.locator('code span[style]').first()).toBeVisible()
  assert.equal(loadedHighlighter, true)

  await go(page, '/components/code-block?theme=light')
  const basic = page.locator('#basic-code code')
  const keyword = await tokenColor(basic, 'export')
  assert.notEqual(keyword, await tokenColor(basic, 'Greeting'))
  assert.match(await basic.textContent(), /return <p>Hello, \{name\}\.<\/p>;/)
  await expect(basic.locator('p')).toHaveCount(0)
  await tokenColor(page.locator('#numbered-code [data-code-line="1"]'), 'export')
  const output = page.locator('#output-code code')
  await expect(output).toContainText('Compiled successfully')
  await expect(output.locator('span')).toHaveCount(0)

  await go(page, '/components/code-block?theme=dark')
  assert.notEqual(await tokenColor(basic, 'export'), keyword)
  const example = page.getByRole('region', { name: 'Basic', exact: true })
  await example.getByRole('tab', { name: 'Code', exact: true }).click()
  const source = example.locator('#code-block-basic-example-source code')
  assert.notEqual(await tokenColor(source, 'CodeBlock'), await tokenColor(source, "'source'"))
}

const transparent = 'rgba(0, 0, 0, 0)'

async function checkPaint(plane, row) {
  await expect(row).toHaveAttribute('data-fluid-hover-active', '', { timeout: 4000 })
  await expect(plane).toHaveCSS('opacity', '1')
  assert.notEqual(
    await plane.evaluate((node) => getComputedStyle(node).backgroundColor),
    transparent,
  )
  await expect(row).toHaveCSS('background-color', transparent)
  await expect
    .poll(async () => {
      const [item, highlight] = await Promise.all([row.boundingBox(), plane.boundingBox()])
      if (!item || !highlight) return Infinity
      return Math.max(
        ...['x', 'y', 'width', 'height'].map((key) => Math.abs(item[key] - highlight[key])),
      )
    })
    .toBeLessThan(1)
}

async function hoverMotion(page, reducedMotion) {
  await page.emulateMedia({ reducedMotion })
  await page.addInitScript(() => {
    const animate = Element.prototype.animate
    const highlights = new WeakSet()
    window.animatedHighlight = (element) => highlights.has(element)
    Element.prototype.animate = function (keyframes, options) {
      if (this.matches('[data-slot=fluid-hover-highlight]') && keyframes.at(-1)?.transform) {
        highlights.add(this)
      }
      return animate.call(this, keyframes, options)
    }
    window.movingMenus = new WeakSet()
    window.movingChips = new WeakSet()
    document.addEventListener('transitionrun', ({ propertyName, target }) => {
      if (propertyName === 'opacity' && target.matches('.fluid-native-menu')) {
        window.movingMenus.add(target)
      }
      if (propertyName === 'opacity' && target.matches('[data-combo-chip]')) {
        window.movingChips.add(target)
      }
    })
  })
  const expectingMotion = reducedMotion === 'no-preference'
  for (const example of [
    {
      path: '/components/button',
      triggerRole: 'combobox',
      trigger: 'Button variant',
      role: 'option',
      first: 'Secondary',
      second: 'Tertiary',
      keyboard: 'Home',
    },
    {
      path: '/components/dropdown',
      triggerRole: 'button',
      trigger: 'Workspace menu',
      role: 'menuitemcheckbox',
      first: 'Recents',
      second: 'Favorites',
    },
    {
      path: '/components/combobox',
      triggerRole: 'combobox',
      trigger: 'Components',
      role: 'option',
      first: 'Accordion',
      second: 'Badge',
      chip: 'Remove Badge',
    },
  ]) {
    await go(page, example.path)
    const playground = page.getByRole('region', { name: 'Playground', exact: true })
    const trigger = (example.chip ? playground : page).getByRole(example.triggerRole, {
      name: example.trigger,
      exact: true,
    })
    await trigger.evaluate((element) => element.scrollIntoView({ block: 'center' }))
    if (example.chip) await trigger.press('ArrowDown')
    else await trigger.click()
    const first = (example.chip ? playground : page).getByRole(example.role, {
      name: example.first,
      exact: true,
    })
    const second = (example.chip ? playground : page).getByRole(example.role, {
      name: example.second,
      exact: true,
    })
    const root = first.locator('xpath=ancestor::*[@data-fluid-hover-root][1]')
    const plane = root.locator(':scope > [data-slot=fluid-hover-highlight]')
    const popup = root.locator('xpath=ancestor-or-self::*[contains(@class,"fluid-native-menu")][1]')
    await expect(popup).toHaveCSS('opacity', '1')
    await first.hover()
    await checkPaint(plane, first)
    const initial = await plane.elementHandle()
    await second.hover()
    await checkPaint(plane, second)
    assert.ok(await plane.evaluate((node, before) => node === before, initial))
    assert.equal(await plane.evaluate((node) => window.animatedHighlight(node)), expectingMotion)
    assert.equal(
      await plane.evaluate((node) => window.movingMenus.has(node.closest('.fluid-native-menu'))),
      expectingMotion,
    )
    if (example.keyboard) {
      await page.keyboard.press(example.keyboard)
      await expect(page.getByRole('option', { name: 'Primary', exact: true })).toHaveAttribute(
        'data-fluid-hover-active',
        '',
      )
    }
    if (example.chip) {
      await second.click()
      const chip = playground.getByRole('button', { name: example.chip, exact: true })
      await expect(chip).toBeVisible()
      await expect
        .poll(() =>
          chip.evaluate((node) => window.movingChips.has(node.closest('[data-combo-chip]'))),
        )
        .toBe(expectingMotion)
    }
  }
  await go(page, '/components/breadcrumb')
  const basic = page.getByRole('region', { name: 'Basic', exact: true })
  const trail = basic.getByRole('navigation')
  const plane = trail.locator('[data-slot=fluid-hover-highlight]')
  const home = trail.getByRole('button', { name: 'Home', exact: true })
  await home.hover()
  await checkPaint(plane, home)
  const current = trail.getByRole('link', { name: 'Breadcrumb', exact: true })
  await current.hover()
  await checkPaint(plane, current)
  await expect(current).toHaveAttribute('aria-current', 'page')
  assert.equal(await plane.evaluate((node) => window.animatedHighlight(node)), expectingMotion)

  const clickable = page.getByRole('region', { name: 'Open on click', exact: true })
  const step = clickable.getByRole('button', { name: 'Components', exact: true })
  const chevron = step.locator('[data-slot=breadcrumb-separator] svg')
  await expect(chevron).toHaveCSS('rotate', 'none')
  await step.click()
  await expect(chevron).toHaveCSS('rotate', '90deg')
  await page.keyboard.press('Escape')
  await expect(chevron).toHaveCSS('rotate', 'none')
}

const failures = []
for (const [name, launcher] of [
  ['Chromium', chromium],
  ['WebKit', webkit],
]) {
  const browser = await launcher.launch()
  try {
    for (const [scenario, verify] of [
      ['syntax highlighting', codeHighlighting],
      ['Fluid hover and popup motion', (page) => hoverMotion(page, 'no-preference')],
      ['reduced motion', (page) => hoverMotion(page, 'reduce')],
    ]) {
      const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } })
      try {
        await verify(page)
        console.log(`${name}: ${scenario} passed`)
      } catch (error) {
        failures.push(`${name}: ${scenario}\n${error.stack}`)
      } finally {
        await page.close()
      }
    }
  } finally {
    await browser.close()
  }
}
assert.equal(failures.length, 0, failures.join('\n\n'))
