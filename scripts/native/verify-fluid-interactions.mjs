import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(new URL('../../package.json', import.meta.url))
const { chromium, webkit } = require('@playwright/test')
const origin = process.argv[2] ?? 'http://127.0.0.1:5399'

for (const [name, launcher, options] of [
  ['Chromium', chromium, {}],
  ['WebKit', webkit, {}],
]) {
  const browser = await launcher.launch(options)
  try {
    const context = await browser.newContext({
      reducedMotion: 'no-preference',
      viewport: { width: 1440, height: 1000 },
    })
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    const go = async (path) => {
      await page.goto(new URL(path, origin).href)
      await page.locator('#app[data-adopted]').waitFor()
    }

    for (const kind of ['input', 'textarea']) {
      await go(`/components/${kind}`)
      const invalid = page.getByRole('textbox', { name: 'Invalid example', exact: true })
      await invalid.fill('Edited invalid example')
      await page.getByRole('textbox', { name: 'Name', exact: true }).fill('Workspace')
      assert.equal(await invalid.inputValue(), 'Edited invalid example')
      await page.getByRole('tab', { name: 'Code', exact: true }).click()
      await page.getByRole('tab', { name: 'Preview', exact: true }).click()
      assert.equal(await invalid.inputValue(), 'Edited invalid example')
    }
    await go('/components/input-group')
    const invite = page.getByRole('textbox', { name: 'Invite code', exact: true })
    await invite.fill('123456')
    await page.getByRole('textbox', { name: 'Workspace name', exact: true }).fill('Studio')
    assert.equal(await invite.inputValue(), '123456')
    assert.equal(
      await page
        .getByRole('textbox', { name: 'Account email', exact: true })
        .getAttribute('readonly'),
      '',
    )

    await go('/components/button')
    const playground = page.getByRole('region', { name: 'Button playground' })
    const liveButton = playground.locator('[data-button-playground-preview] button')
    await playground.getByRole('textbox', { name: 'Label', exact: true }).fill('Launch')
    assert.equal(await liveButton.textContent(), 'Launch')
    await liveButton.press('Enter')
    await playground.getByText('Pressed 1 time', { exact: true }).waitFor()
    await playground.getByRole('combobox', { name: 'Button variant', exact: true }).click()
    await page.getByRole('option', { name: 'Secondary', exact: true }).click()
    await playground.getByRole('switch', { name: 'Leading icon', exact: true }).press('Space')
    assert.equal(await liveButton.locator('svg').count(), 1)
    await playground.getByRole('switch', { name: 'Disabled', exact: true }).click()
    assert.equal(await liveButton.isDisabled(), true)
    await playground.getByRole('switch', { name: 'Disabled', exact: true }).click()
    await playground.getByRole('switch', { name: 'Loading', exact: true }).click()
    assert.equal(await liveButton.getAttribute('aria-busy'), 'true')
    assert.equal(await liveButton.isDisabled(), true)
    await playground.getByRole('button', { name: 'Reset', exact: true }).click()
    assert.equal(await liveButton.isDisabled(), false)
    assert.equal(await liveButton.textContent(), 'Get started')
    assert.equal(await liveButton.locator('svg').count(), 0)
    await playground.getByRole('button', { name: 'Shuffle', exact: true }).press('Enter')
    assert.equal(await liveButton.locator('svg').count(), 2)
    await playground.getByRole('switch', { name: 'Icon only', exact: true }).click()
    assert.equal(await liveButton.locator('svg').count(), 1)
    assert.equal(await liveButton.getAttribute('aria-label'), 'Get started')
    await page.locator('[data-command-shortcut-ready]').waitFor({ state: 'attached' })
    await page.keyboard.press('Meta+k')
    const search = page.getByRole('dialog', { name: 'Search components' })
    const searchPanel = search.locator('[data-fluid-command-dialog]')
    await searchPanel.waitFor()
    const searchInput = search.getByRole('combobox', { name: 'Search documentation' })
    await searchInput.fill('thinkingindicator')
    await search.getByRole('option', { name: 'ThinkingIndicator', exact: true }).waitFor()
    await searchInput.press('ArrowDown')
    await searchInput.press('Enter')
    await page.waitForURL('**/components/thinking-indicator')
    await searchPanel.waitFor({ state: 'hidden' })
    const indicator = page.locator('#thinking-busy')
    const path = indicator.locator('svg path')
    assert.equal(await indicator.getAttribute('role'), 'status')
    const start = await path.getAttribute('d')
    await page.waitForFunction(
      (d) => document.querySelector('#thinking-busy svg path')?.getAttribute('d') !== d,
      start,
    )
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForFunction(() =>
      document
        .querySelector('#thinking-busy svg path')
        ?.getAttribute('d')
        ?.startsWith('M 12 12 C 14'),
    )
    await page.emulateMedia({ reducedMotion: 'no-preference' })

    await go('/components/carousel-dots')
    const manual = page.getByRole('group', { name: 'Controlled slides' })
    await manual.getByRole('button', { name: 'Go to slide 3' }).press('Enter')
    assert.equal(
      await manual.getByRole('button', { name: 'Go to slide 3' }).getAttribute('aria-current'),
      'true',
    )
    const autoplay = page.getByRole('group', { name: 'Autoplay slides' })
    await autoplay.locator('[aria-current="true"][aria-label="Go to slide 2"]').waitFor()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const restingIndex = await autoplay.locator('[aria-current="true"]').getAttribute('aria-label')
    await page.getByRole('tab', { name: 'Code', exact: true }).click()
    await page.getByRole('tab', { name: 'Preview', exact: true }).click()
    assert.equal(
      await autoplay.locator('[aria-current="true"]').getAttribute('aria-label'),
      restingIndex,
    )

    await go('/components/ask-user-questions')
    const overview = page.getByRole('radio', { name: 'Overview' })
    await overview.press('Space')
    await page.getByRole('button', { name: 'Next', exact: true }).click()
    await page.getByRole('heading', { name: 'What notifications do you want?' }).waitFor()
    await page.getByRole('button', { name: 'Skip', exact: true }).click()
    const nameField = page.getByRole('textbox', { name: 'What is the workspace name?' })
    await nameField.fill('Studio')
    await page.getByRole('button', { name: 'Submit', exact: true }).click()
    await page.getByText('Answers saved', { exact: true }).waitFor()

    await go('/components/thinking-steps')
    const thinking = page.getByRole('button', { name: 'Thinking 3 steps' })
    await thinking.press('Enter')
    await page.getByText('Read the component API and checked the browser interactions.').waitFor()
    await thinking.press('Space')
    await page
      .getByText('Read the component API and checked the browser interactions.')
      .waitFor({ state: 'hidden' })

    await go('/components/code-block')
    await page.locator('#code-block-demo [data-code-line="2"]').waitFor()
    await page.getByRole('tab', { name: 'Code', exact: true }).click()
    await page.locator('#code-block-example-source code').waitFor()
    let clipboard = 'covered by Chromium permission'
    if (name === 'Chromium') {
      await context.grantPermissions(['clipboard-read', 'clipboard-write'])
      const copy = page
        .getByRole('tabpanel', { name: 'Code', exact: true })
        .getByRole('button', { name: 'Copy code', exact: true })
      await copy.press('Enter')
      await page.waitForFunction(async () =>
        (await navigator.clipboard.readText()).startsWith('CodeBlock(h,'),
      )
      clipboard = 'copied exact active source'
      assert.equal(await copy.evaluate((element) => element === document.activeElement), true)
    }
    assert.deepEqual(errors, [])
    console.log(
      JSON.stringify({
        engine: name,
        editableFieldRetention: true,
        buttonPlayground: true,
        search: true,
        thinkingIndicator: true,
        carousel: true,
        questions: true,
        thinkingSteps: true,
        clipboard,
        errors,
      }),
    )
  } finally {
    await browser.close()
  }
}
