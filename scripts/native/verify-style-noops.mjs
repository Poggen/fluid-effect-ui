import assert from 'node:assert/strict'
import { chromium, webkit } from '@playwright/test'

const origin = process.argv[2]
if (!origin) throw new Error('Production showcase origin required')
for (const [engine, launcher] of [
  ['Chromium', chromium],
  ['WebKit', webkit],
]) {
  const browser = await launcher.launch()
  try {
    const page = await browser.newPage()
    await page.goto(origin)
    await page.locator('#app[data-adopted]').waitFor()
    const results = await page.evaluate(() => {
      const pairs = [
        ['border border-info/30 bg-surface-2', 'border bg-surface-2'],
        ['absolute inset-y-0 w-px bg-info', 'absolute inset-y-0 w-px'],
        [
          '-mx-2 -mt-1 mt-2 flex flex-col border-t border-border/60 px-1.5 pt-1.5',
          '-mx-2 mt-2 flex flex-col border-t border-border/60 px-1.5 pt-1.5',
        ],
      ]
      const style = (node) => {
        const css = getComputedStyle(node)
        return Object.fromEntries(
          [
            'borderTopColor',
            'borderTopWidth',
            'backgroundColor',
            'backgroundImage',
            'marginTop',
          ].map((name) => [name, css[name]]),
        )
      }
      return pairs.map(([beforeClass, afterClass]) => {
        const node = document.createElement('div')
        node.className = beforeClass
        document.body.append(node)
        const before = style(node)
        node.className = afterClass
        const after = style(node)
        node.remove()
        return { beforeClass, afterClass, before, after }
      })
    })
    for (const result of results) assert.deepEqual(result.after, result.before)
    console.log(JSON.stringify({ engine, productionStyleEquivalence: results }))
  } finally {
    await browser.close()
  }
}
