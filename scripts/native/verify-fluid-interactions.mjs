import assert from 'node:assert/strict'
import { createRequire } from 'node:module'

const require = createRequire(new URL('../../package.json', import.meta.url))
const { chromium, webkit, devices, expect } = require('@playwright/test')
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
    const specimen = (name) => page.getByRole('region', { name, exact: true })
    const go = async (path) => {
      await page.goto(new URL(path, origin).href)
      await page.locator('#app[data-adopted]').waitFor()
    }

    for (const kind of ['input', 'textarea']) {
      await go(`/components/${kind}`)
      const frame = specimen('Invalid')
      const invalid = frame.getByRole('textbox')
      assert.equal(await invalid.inputValue(), kind === 'textarea' ? 'Hi' : 'ada@anthropic')
      await invalid.fill('Edited invalid example')
      await specimen('Basic').getByRole('textbox').fill('Workspace')
      await expect(invalid).toHaveValue('Edited invalid example')
      await frame.getByRole('tab', { name: 'Code', exact: true }).click()
      await frame.getByRole('tab', { name: 'Preview', exact: true }).click()
      await expect(invalid).toHaveValue('Edited invalid example')
      await expect(specimen('Disabled').getByRole('textbox')).toBeDisabled()
    }
    await go('/components/checkbox')
    const terms = specimen('Basic').getByRole('checkbox', { name: 'Accept terms and conditions' })
    await specimen('Basic').getByText('Accept terms and conditions', { exact: true }).click()
    await expect(terms).toBeChecked()
    await terms.press('Space')
    await expect(terms).not.toBeChecked()
    await expect(specimen('With a description').getByRole('checkbox')).toHaveAccessibleDescription(
      'One email a month, never more.',
    )
    await expect(
      specimen('Invalid and disabled').getByRole('checkbox', { name: 'Managed by your admin' }),
    ).toBeDisabled()

    await go('/components/checkbox-group')
    const fruit = specimen('Basic').getByRole('group', { name: 'Fruit' })
    const apples = fruit.getByRole('checkbox', { name: 'Apples' })
    const bananas = fruit.getByRole('checkbox', { name: 'Bananas' })
    await expect(apples).toBeChecked()
    await apples.press('ArrowDown')
    await expect(bananas).toBeFocused()
    await bananas.press('Enter')
    await expect(bananas).toBeChecked()
    const selectionBand = fruit.locator('[data-slot=checkbox-selection]')
    await expect(selectionBand).toHaveCount(1)
    const [band, upper, lower] = await Promise.all([
      selectionBand.boundingBox(),
      apples.boundingBox(),
      bananas.boundingBox(),
    ])
    assert.ok(
      band && upper && lower && band.y <= upper.y && band.y + band.height >= lower.y + lower.height,
      'A single selection background spans both selected rows',
    )
    await bananas.press('End')
    const dates = fruit.getByRole('checkbox', { name: 'Dates' })
    await expect(dates).toBeFocused()
    await dates.press('ArrowDown')
    await expect(apples).toBeFocused()
    await dates.hover()
    await expect(fruit.locator('[data-slot=fluid-hover-highlight]')).toHaveAttribute(
      'data-visible',
      '',
    )

    await go('/components/input-group')
    const fields = specimen('Multiple Fields')
    const email = fields.getByRole('textbox', { name: 'Email', exact: true })
    await email.fill('studio@example.com')
    await fields.getByRole('textbox', { name: 'Name', exact: true }).fill('Studio')
    await expect(email).toHaveValue('studio@example.com')

    await go('/components/button')
    const playground = page.getByRole('region', { name: 'Button playground controls' })
    const preview = specimen('Playground')
    const liveButton = preview.locator('[data-button-playground-preview] button')
    const label = playground.getByRole('textbox', { name: 'Label', exact: true })
    const previewAtDesktop = await preview.boundingBox()
    const controlsAtDesktop = await playground.boundingBox()
    assert.ok(previewAtDesktop && controlsAtDesktop)
    assert.ok(controlsAtDesktop.x > previewAtDesktop.x + previewAtDesktop.width)
    await label.fill('Launch')
    await label.evaluate((input) => input.setSelectionRange(1, 4))
    const retainedLabel = await label.elementHandle()
    await page.setViewportSize({ width: 390, height: 844 })
    const previewAtPhone = await preview.boundingBox()
    const controlsAtPhone = await playground.boundingBox()
    assert.ok(previewAtPhone && controlsAtPhone)
    assert.ok(controlsAtPhone.y >= previewAtPhone.y + previewAtPhone.height)
    assert.ok(
      await retainedLabel.evaluate(
        (input) =>
          document.activeElement === input &&
          input.selectionStart === 1 &&
          input.selectionEnd === 4,
      ),
    )
    await expect(label).toHaveValue('Launch')
    await page.setViewportSize({ width: 1440, height: 1000 })
    await expect(label).toBeFocused()
    assert.equal(await liveButton.textContent(), 'Launch')
    await liveButton.press('Enter')
    await preview.getByText('Pressed 1 time', { exact: true }).waitFor()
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
    const searchPanel = search.and(page.locator('[data-fluid-command-dialog]'))
    await searchPanel.waitFor()
    const searchInput = search.getByRole('combobox', { name: 'Search documentation' })
    await searchInput.fill('thinkingindicator')
    await search.getByRole('option', { name: 'ThinkingIndicator', exact: true }).waitFor()
    await searchInput.press('ArrowDown')
    await searchInput.press('Enter')
    await page.waitForURL('**/components/thinking-indicator')
    await searchPanel.waitFor({ state: 'hidden' })
    const indicator = page.locator('#thinking-basic')
    const path = indicator.locator('svg path')
    assert.equal(await indicator.getAttribute('role'), 'status')
    const start = await path.getAttribute('d')
    await page.waitForFunction(
      (d) => document.querySelector('#thinking-basic svg path')?.getAttribute('d') !== d,
      start,
    )
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.waitForFunction(() =>
      document
        .querySelector('#thinking-basic svg path')
        ?.getAttribute('d')
        ?.startsWith('M 12 12 C 14'),
    )
    await page.emulateMedia({ reducedMotion: 'no-preference' })

    await go('/components/carousel-dots')
    const manual = page.getByRole('group', { name: 'Controlled slides' })
    await manual.getByRole('button', { name: 'Show Sent' }).press('Enter')
    assert.equal(
      await manual.getByRole('button', { name: 'Show Sent' }).getAttribute('aria-current'),
      'true',
    )
    const autoplay = page.getByRole('group', { name: 'Autoplay slides' })
    await autoplay.locator('[aria-current="true"][aria-label="Show Drafts"]').waitFor()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    const restingIndex = await autoplay.locator('[aria-current="true"]').getAttribute('aria-label')
    await specimen('Autoplay').getByRole('tab', { name: 'Code', exact: true }).click()
    await specimen('Autoplay').getByRole('tab', { name: 'Preview', exact: true }).click()
    assert.equal(
      await autoplay.locator('[aria-current="true"]').getAttribute('aria-label'),
      restingIndex,
    )

    await go('/components/dropdown')
    const workspaceMenu = page.getByRole('button', { name: 'Workspace menu', exact: true })
    await workspaceMenu.click()
    await page.getByRole('menuitemcheckbox', { name: 'Favorites', exact: true }).click()
    await expect(specimen('Triggered menu').locator('output')).toContainText('Favorites')
    await expect(workspaceMenu).toBeFocused()

    await go('/components/color-picker')
    const fill = specimen('Popover').getByRole('button', { name: 'Fill', exact: true })
    await fill.press('Enter')
    await expect(fill).toHaveAttribute('aria-expanded', 'true')
    const hex = page
      .locator('#color-picker-popover')
      .getByRole('textbox', { name: 'Hex value', exact: true })
    await hex.fill('FF3B30')
    await hex.press('Enter')
    await expect(fill).toContainText('FF3B30')
    await page.keyboard.press('Escape')
    await expect(fill).toHaveAttribute('aria-expanded', 'false')
    await expect(fill).toBeFocused()

    await go('/components/input-message')
    const suggestions = specimen('Suggestions')
    const message = suggestions.getByRole('textbox', { name: 'Message', exact: true })
    const prompts = suggestions.getByRole('listbox', { name: 'Suggested prompts' })
    const first = prompts.getByRole('option', { name: 'What is Fluid Functionalism about?' })
    const nextPrompt = 'How does Micka tune the springs behind these animations?'
    const second = prompts.getByRole('option', { name: nextPrompt })
    const noActivePrompt = () =>
      expect.poll(() => message.getAttribute('aria-activedescendant')).toBeNull()
    const resetPrompt = async () => {
      await message.fill('')
      await expect(first).toBeVisible()
      await page.mouse.move(0, 0)
      await noActivePrompt()
    }
    await message.scrollIntoViewIfNeeded()
    await page.mouse.move(0, 0)
    await message.focus()
    const [firstId, secondId] = await Promise.all([
      first.getAttribute('id'),
      second.getAttribute('id'),
    ])
    assert.ok(firstId && secondId)
    await noActivePrompt()
    await message.press('ArrowDown')
    await expect(message).toHaveAttribute('aria-activedescendant', firstId)
    await message.press('ArrowDown')
    await expect(message).toHaveAttribute('aria-activedescendant', secondId)
    await message.press('Enter')
    await expect(message).toHaveValue(nextPrompt)
    await expect(message).toBeFocused()
    await resetPrompt()
    await message.press('ArrowDown')
    await expect(message).toHaveAttribute('aria-activedescendant', firstId)
    await message.press('Escape')
    await noActivePrompt()
    await message.press('ArrowUp')
    await noActivePrompt()
    await message.fill('Typed draft')
    await expect(message).toHaveValue('Typed draft')
    await resetPrompt()
    await message.press('ArrowDown')
    await expect(message).toHaveAttribute('aria-activedescendant', firstId)
    await message.press('Tab')
    await expect(message).toHaveValue('Why is every other input box so stiff?')
    await resetPrompt()
    const queued = specimen('Queued messages')
    const queue = queued.getByRole('list', { name: 'Queued messages' })
    await expect(queue.getByRole('listitem')).toHaveCount(1)
    await queued.getByRole('button', { name: 'Expand queued messages' }).press('Enter')
    await expect(queue.getByRole('listitem')).toHaveCount(3)
    await queue
      .getByRole('button', { name: 'Edit queued message: Match these mockups' })
      .press('Enter')
    await expect(queued.getByRole('textbox')).toHaveValue('Match these mockups')
    await expect(queued.getByRole('textbox')).toBeFocused()

    await go('/components/ask-user-questions')
    const multiple = specimen('Multiple questions')
    await multiple.getByRole('radio', { name: /Designer/u }).press('Space')
    await multiple.getByRole('heading', { name: 'Which tool do you use most?' }).waitFor()
    const skippable = specimen('Skippable')
    await skippable.getByRole('button', { name: 'Skip', exact: true }).click()
    await skippable.getByRole('heading', { name: 'How often do you use it?' }).waitFor()

    await go('/components/thinking-steps')
    const thinking = specimen('Basic').getByRole('button', { name: 'Thinking', exact: true })
    await expect(specimen('Basic').getByText('Searched the web')).toBeVisible()
    await thinking.press('Enter')
    await expect(specimen('Basic').getByText('Searched the web')).toBeHidden()
    await thinking.press('Space')
    await expect(specimen('Basic').getByText('Searched the web')).toBeVisible()

    const placement = async (controls, location) => {
      await expect(controls).toBeVisible({ timeout: 5000 })
      const stage = await specimen('Playground').boundingBox()
      const rail = await controls.boundingBox()
      assert.ok(stage && rail)
      if (location === 'right') assert.ok(rail.x >= stage.x + stage.width)
      else assert.ok(rail.y >= stage.y + stage.height)
    }

    await go('/components/data-table')
    const tableControls = page.getByRole('region', { name: 'DataTable playground controls' })
    await placement(tableControls, 'right')
    const table = page.getByRole('region', { name: 'Components', exact: true })
    const previousPage = table.getByRole('button', { name: 'Previous page' })
    const nextPage = table.getByRole('button', { name: 'Next page' })
    await expect(previousPage).toBeDisabled()
    await expect(table.getByText('Page 1 of', { exact: false })).toBeVisible()
    await nextPage.press('Enter')
    await expect(table.getByText('Page 2 of', { exact: false })).toBeVisible()
    await expect(nextPage).toBeFocused()
    await previousPage.click()
    await expect(table.getByText('Page 1 of', { exact: false })).toBeVisible()
    await expect(previousPage).toBeDisabled()
    const addFilter = table.getByRole('combobox', { name: 'Add a filter' })
    const filterIcon = addFilter.locator('svg').first()
    await expect(filterIcon).toBeVisible()
    assert.ok(
      await filterIcon.evaluate((icon) => {
        for (
          let node = icon.parentElement;
          node?.tagName !== 'BUTTON' && node;
          node = node.parentElement
        ) {
          const style = getComputedStyle(node)
          if (style.clip !== 'auto' || style.clipPath !== 'none') return false
        }
        return true
      }),
      'The DataTable filter glyph is painted within the icon button',
    )
    await addFilter.press('Enter')
    await page.getByRole('option', { name: 'Primitives', exact: true }).click()
    const primitives = table.getByRole('button', { name: 'Primitives values' })
    await primitives.click()
    await page.getByRole('menuitemcheckbox', { name: 'None', exact: true }).click()
    await expect(table.getByRole('row', { name: /Badge/u })).toBeVisible()
    await expect(table.getByRole('row', { name: /Accordion/u })).toHaveCount(0)
    await page.keyboard.press('Escape')
    await expect(primitives).toBeFocused()
    await table.getByRole('button', { name: 'Filters (1)' }).click()
    await expect(primitives).toBeHidden()
    await table.getByRole('button', { name: 'Props', exact: true }).click()
    await page.getByRole('menuitem', { name: 'Add filter', exact: true }).click()
    await expect(primitives).toBeVisible()
    await expect(table.getByRole('spinbutton', { name: 'Props min' })).toBeVisible()
    await table.getByRole('button', { name: 'Remove Props filter' }).press('Enter')
    await table.getByRole('button', { name: 'Remove Primitives filter' }).press('Enter')
    await expect(addFilter).toBeVisible()
    const tableSearch = table.getByRole('searchbox', { name: 'Search Components' })
    const openSearch = table.getByRole('button', { name: 'Search Components' })
    const toggle = tableControls.getByRole('switch', { name: 'Search', exact: true })
    await openSearch.press('Enter')
    await expect(tableSearch).toBeFocused()
    await tableSearch.fill('DataTable')
    await expect(table.getByRole('row', { name: /DataTable/ })).toHaveCount(1)
    await expect(table.getByRole('row', { name: /CodeBlock/ })).toHaveCount(0)
    await tableSearch.clear()
    await tableSearch.press('Escape')
    await expect(openSearch).toBeFocused()
    await toggle.press('Space')
    await expect(openSearch).toBeHidden()
    await expect(page).toHaveURL(/preset=/)
    await page.reload()
    await expect(toggle).not.toBeChecked()
    await expect(openSearch).toBeHidden()
    await page.setViewportSize({ width: 390, height: 844 })
    await placement(tableControls, 'below')
    await tableControls.getByRole('button', { name: 'Reset' }).click()
    await expect(openSearch).toBeVisible()
    const expectNoHorizontalOverflow = async () => {
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }))
      assert.ok(
        scrollWidth <= clientWidth,
        `The phone layout scrolls horizontally (${scrollWidth}px content in ${clientWidth}px)`,
      )
    }
    await expectNoHorizontalOverflow()

    await page.setViewportSize({ width: 1440, height: 1000 })
    await go('/components/sidebar')
    const sidebarControls = page.getByRole('region', { name: 'Sidebar playground controls' })
    await placement(sidebarControls, 'right')
    const sidebar = specimen('Playground')
    const project = sidebar.getByRole('button', { name: 'fluid-functionalism', exact: true })
    const row = sidebar.getByRole('button', { name: 'Dark mode token audit , unread', exact: true })
    await expect(row).toBeVisible()
    await project.press('Space')
    await expect(row).toBeHidden()
    await project.click()
    await expect(row).toBeVisible()
    await sidebar.getByRole('textbox', { name: 'Search workspace' }).fill('token audit')
    await expect(row).toBeVisible()
    await expect(
      sidebar.getByRole('button', { name: 'Sidebar component creation', exact: true }),
    ).toBeHidden()
    await page.setViewportSize({ width: 390, height: 844 })
    await placement(sidebarControls, 'below')
    await sidebarControls.getByRole('button', { name: 'Reset' }).click()
    await expect(
      sidebar.getByRole('button', { name: 'Sidebar component creation', exact: true }),
    ).toBeVisible()
    await expectNoHorizontalOverflow()

    await page.setViewportSize({ width: 1440, height: 1000 })
    await go('/components/combobox')
    const combo = specimen('Playground')
    const comboInput = combo.getByRole('combobox', { name: 'Components', exact: true })
    const chip = combo.getByRole('button', { name: 'Remove Combobox', exact: true })
    const [inputBox, chipBox] = await Promise.all([comboInput.boundingBox(), chip.boundingBox()])
    assert.ok(inputBox && chipBox && inputBox.y < chipBox.y + chipBox.height)
    await comboInput.press('ArrowDown')
    await combo.getByRole('option', { name: 'Accordion', exact: true }).waitFor()
    await comboInput.press('Escape')

    await go('/components/date-picker')
    const startTime = specimen('Date and time').getByRole('combobox', {
      name: 'Start time',
      exact: true,
    })
    await expect(startTime).toHaveValue(/^11:00/u)
    await startTime.press('ArrowDown')
    await expect(startTime).toHaveAttribute('aria-expanded', 'true')
    await startTime.press('Escape')
    await expect(startTime).toHaveAttribute('aria-expanded', 'false')
    await startTime.press('Escape')
    await expect(startTime).toHaveValue(/^11:00/u)
    await expect(startTime).toBeFocused()

    await go('/components/accordion')
    const accordion = specimen('Playground')
    const accordionFirst = accordion.getByRole('button', { name: 'What is Fluid Functionalism?' })
    const accordionSecond = accordion.getByRole('button', { name: 'How does fluid hover work?' })
    const accordionLast = accordion.getByRole('button', {
      name: 'Is it compatible with shadcn/ui?',
    })
    await expect(accordionFirst).toHaveAttribute('aria-expanded', 'true')
    await accordionFirst.press('ArrowDown')
    await expect(accordionSecond).toBeFocused()
    await accordionSecond.press('End')
    await expect(accordionLast).toBeFocused()
    await accordionLast.press('Home')
    await expect(accordionFirst).toBeFocused()
    await accordionFirst.press('ArrowUp')
    await expect(accordionLast).toBeFocused()
    await accordionLast.press('Enter')
    await expect(accordionLast).toHaveAttribute('aria-expanded', 'true')
    await expect(accordionFirst).toHaveAttribute('aria-expanded', 'false')
    await expect(accordionLast).toBeFocused()

    await go('/components/banner')
    const banner = specimen('Playground')
    const bannerTitle = banner.getByText('Fluid Functionalism is installed', { exact: true })
    await expect(bannerTitle).toBeVisible()
    const titleBox = await bannerTitle.boundingBox()
    assert.ok(titleBox && titleBox.width > 160, 'Banner has room for its title')
    await banner.getByRole('button', { name: /dismiss/i }).click()
    await expect(bannerTitle).toBeHidden()
    await page
      .getByRole('region', { name: 'Banner playground controls' })
      .getByRole('button', { name: 'Show banner', exact: true })
      .click()
    await expect(bannerTitle).toBeVisible()

    await go('/components/code-block')
    await page.locator('#numbered-code [data-code-line="2"]').waitFor()
    const code = specimen('Basic')
    await code.getByRole('tab', { name: 'Code', exact: true }).click()
    await code.locator('#code-block-basic-example-source code').waitFor()
    let clipboard = 'covered by Chromium permission'
    if (name === 'Chromium') {
      const clipboardAvailable = await page.evaluate(
        () => typeof navigator.clipboard?.readText === 'function',
      )
      if (clipboardAvailable) await context.grantPermissions(['clipboard-read', 'clipboard-write'])
      else
        await page.evaluate(() => {
          document.addEventListener(
            'copy',
            (event) => {
              const focused = document.activeElement
              if (event.isTrusted && focused instanceof HTMLTextAreaElement) {
                window.showcaseCopiedText = focused.value.slice(
                  focused.selectionStart,
                  focused.selectionEnd,
                )
              }
            },
            { once: true },
          )
        })
      const copy = code
        .getByRole('tabpanel', { name: 'Code', exact: true })
        .getByRole('button', { name: 'Copy code', exact: true })
      await copy.press('Enter')
      await page.waitForFunction(async (hasClipboard) => {
        const text = hasClipboard ? await navigator.clipboard.readText() : window.showcaseCopiedText
        return text?.startsWith('CodeBlock(h,')
      }, clipboardAvailable)
      clipboard = 'copied exact active source'
      assert.equal(await copy.evaluate((element) => element === document.activeElement), true)
    }
    const phone = await browser.newPage({ ...devices['iPhone 15'], colorScheme: 'dark' })
    try {
      await phone.goto(new URL('/?theme=dark', origin).href)
      await phone.locator('#app[data-adopted]').waitFor()
      const tabTile = phone.locator('[data-component="fluid/tabs"]')
      const navigation = tabTile.getByRole('tablist', { name: 'Navigation' })
      await expect(navigation).toBeVisible()
      await expect(tabTile.getByRole('tablist')).toHaveCount(1)
      const home = navigation.getByRole('tab', { name: 'Home', exact: true })
      const chat = navigation.getByRole('tab', { name: 'Chat', exact: true })
      const inbox = navigation.getByRole('tab', { name: 'Inbox', exact: true })
      await expect(home).toHaveAttribute('aria-selected', 'true')
      await chat.tap()
      await expect(chat).toHaveAttribute('aria-selected', 'true')
      await expect(tabTile.getByRole('tabpanel')).toHaveCount(0)
      await expect
        .poll(() =>
          navigation.evaluate((list) => {
            const tabs = [...list.querySelectorAll('[role=tab]')].map((tab) =>
              tab.getBoundingClientRect(),
            )
            const selected = list.querySelector('[aria-selected=true]')?.getBoundingClientRect()
            const pill = list.querySelector('[data-tabs-selected-pill]')?.getBoundingClientRect()
            if (!selected || !pill || tabs.length !== 3) return null
            return {
              widths: tabs.map((tab) => Math.round(tab.width)),
              expanded: selected.width > 40,
              gap: Math.round(tabs[1].left - tabs[0].right),
              centered:
                Math.abs(pill.x - selected.x) < 1 && Math.abs(pill.width - selected.width) < 1,
            }
          }),
        )
        .toMatchObject({
          widths: [40, expect.any(Number), 40],
          expanded: true,
          gap: 2,
          centered: true,
        })
      await chat.press('ArrowRight')
      await expect(inbox).toBeFocused()
      await expect(chat).toHaveAttribute('aria-selected', 'true')
      await inbox.press('Enter')
      await expect(inbox).toHaveAttribute('aria-selected', 'true')
      const features = phone.getByRole('group', { name: 'Features', exact: true })
      const spring = features.getByRole('checkbox', { name: 'Spring physics', exact: true })
      const fluid = features.getByRole('checkbox', { name: 'Fluid hover', exact: true })
      await expect(fluid).toBeChecked()
      await expect(spring).not.toBeChecked()
      const markGeometry = () =>
        fluid.evaluate((input) => {
          const mark = input.nextElementSibling?.getBoundingClientRect()
          if (!mark) throw new Error('Missing checkbox mark')
          const box = input.getBoundingClientRect()
          return {
            dx: Math.abs(box.left + box.width / 2 - (mark.left + mark.width / 2)),
            dy: Math.abs(box.top + box.height / 2 - (mark.top + mark.height / 2)),
          }
        })
      const markOpacity = (checkbox) =>
        checkbox.evaluate((input) => {
          const mark = input.nextElementSibling?.querySelector('path')
          if (!mark) throw new Error('Missing checkbox mark')
          return getComputedStyle(mark).opacity
        })
      await expect.poll(markGeometry).toEqual({ dx: 0, dy: 0 })
      await expect.poll(() => markOpacity(spring)).toBe('0')
      await fluid.uncheck()
      await expect.poll(() => markOpacity(fluid)).toBe('0')
      await fluid.check()
      await expect.poll(() => markOpacity(fluid)).toBe('1')

      const sliderTile = phone.locator('[data-component="fluid/slider"]')
      const opacity = sliderTile.getByRole('slider', { name: 'Opacity' })
      const opacityControl = sliderTile.getByRole('group', { name: 'Opacity' })
      const thumb = opacityControl.locator('[data-slider-thumb]')
      const track = opacityControl.locator('[data-slider-painted-fill]')
      await track.scrollIntoViewIfNeeded()
      const trackBox = await track.boundingBox()
      assert.ok(trackBox && trackBox.width > 0)
      await phone.touchscreen.tap(trackBox.x + trackBox.width / 2, trackBox.y + trackBox.height / 2)
      await expect.poll(() => opacity.inputValue()).not.toBe('35')
      await expect(thumb).toHaveCSS('outline-style', 'none')
      const tappedOpacity = Number(await opacity.inputValue())
      await opacity.press('ArrowRight')
      await expect(opacity).toHaveValue(String(tappedOpacity + 1))
      await expect(thumb).toHaveCSS('outline-style', 'solid')
      const [knob, fill] = await Promise.all([thumb.boundingBox(), track.boundingBox()])
      assert.ok(knob && fill)
      assert.ok(
        Math.abs(knob.y + knob.height / 2 - fill.y - fill.height / 2) < 1 &&
          Math.abs(knob.x + knob.width / 2 - fill.x - fill.width) < 1,
        'The compact thumb is centered on the track at the fill edge',
      )

      const volume = sliderTile.getByRole('group', { name: 'Volume' })
      const volumeFill = volume.locator('[data-slider-painted-fill]')
      const handle = volume.locator('[data-slider-scrub-handle]')
      const [volumeBox, filled, line] = await Promise.all([
        volume.boundingBox(),
        volumeFill.boundingBox(),
        handle.boundingBox(),
      ])
      assert.ok(volumeBox && filled && line)
      assert.ok(Math.abs(filled.width / (volumeBox.width - 2) - 0.6) < 0.005)
      assert.ok(Math.abs(filled.x + filled.width - line.x - 9) < 1)

      const rail = phone.getByRole('complementary', { name: 'Gallery workspace sidebar' })
      await expect(
        rail.getByRole('button', { name: 'Sidebar component height in demo' }),
      ).toHaveAttribute('aria-current', 'page')
      const railSearch = rail.getByRole('textbox', { name: 'Search threads' })
      await railSearch.fill('token audit')
      await expect(railSearch).toHaveValue('token audit')

      const trail = phone.getByRole('navigation', { name: 'Gallery component path' })
      await expect(trail.getByRole('button', { name: /show \d+ hidden steps?/i })).toBeVisible()
      await expect(trail.getByRole('link', { name: 'Roadmap.md' })).toHaveAttribute(
        'aria-current',
        'page',
      )
      await trail.getByRole('button', { name: 'Drafts' }).tap()
      await phone.getByRole('menuitemcheckbox', { name: 'Published' }).tap()
      await expect(trail.getByRole('button', { name: 'Published' })).toBeVisible()

      await phone.goto(new URL('/components/breadcrumb', origin).href)
      await phone.locator('#app[data-adopted]').waitFor()
      const iconTrail = phone.getByRole('region', { name: 'With icons', exact: true })
      await expect(iconTrail.getByRole('link', { name: 'Roadmap.md' })).toHaveAttribute(
        'aria-current',
        'page',
      )
      await expect
        .poll(() => phone.evaluate(() => document.documentElement.scrollWidth - innerWidth))
        .toBe(0)
    } finally {
      await phone.close()
    }
    assert.deepEqual(errors, [])
    console.log(
      JSON.stringify({
        engine: name,
        editableFieldRetention: true,
        checkboxFieldsAndGroup: true,
        mobileCheckboxGlyphs: true,
        buttonPlayground: true,
        tableAndSidebarPlaygrounds: true,
        comboboxChipLayout: true,
        timeSelectionRetainedOnEscape: true,
        bannerPlayground: true,
        search: true,
        thinkingIndicator: true,
        carousel: true,
        dropdown: true,
        colorPicker: true,
        messageSuggestions: true,
        floatingQueue: true,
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
