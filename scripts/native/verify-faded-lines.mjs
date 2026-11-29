import assert from 'node:assert/strict'

export async function verifyFadedLines(browser, engine, url) {
  const measurements = []
  for (const javaScriptEnabled of [false, true]) {
    const page = await browser.newPage({
      javaScriptEnabled,
      viewport: { width: 1150, height: 950 },
      reducedMotion: 'reduce',
    })
    try {
      await page.goto(url)
      if (javaScriptEnabled) {
        await page.locator('#app[data-adopted]').waitFor()
        await page.locator('[data-effect-chart="flat-fade"][data-chart-phase="ready"]').waitFor()
        await page.locator('[data-effect-chart="single-fade"][data-chart-phase="ready"]').waitFor()
        await page
          .locator('[data-effect-brush="flat-brush"] [data-brush-surface] svg.ts-chart')
          .waitFor()
      }
      for (const label of ['Flat faded line', 'Single point without markers', 'Flat line brush']) {
        const plot = page.getByRole('img', { name: label, exact: true })
        await plot.scrollIntoViewIfNeeded()
        const geometry = await plot.evaluate((svg) => {
          const path = svg.querySelector('path[data-ts-key^="line:value:"]')
          if (!path) throw new Error('The visible chart has no data stroke')
          const bounds = svg.getBoundingClientRect()
          const matrix = path.getScreenCTM()
          const box = path.getBBox()
          return {
            left: matrix.a * box.x + matrix.e - bounds.left,
            width: matrix.a * box.width,
            y: matrix.d * (box.y + box.height / 2) + matrix.f - bounds.top,
            height: box.height,
            markers: svg.querySelectorAll('circle[data-ts-key*="marker"]').length,
          }
        })
        const image = (await plot.screenshot({ scale: 'css' })).toString('base64')
        const paint = await page.evaluate(
          async ({ image, geometry }) => {
            const png = new Image()
            png.src = 'data:image/png;base64,' + image
            await png.decode()
            const canvas = document.createElement('canvas')
            canvas.width = png.width
            canvas.height = png.height
            const ctx = canvas.getContext('2d')
            ctx.drawImage(png, 0, 0)
            return [0.04, 0.5, 0.96].map((position) => {
              const x = Math.round(geometry.left + geometry.width * position)
              const y = Math.round(geometry.y)
              const data = ctx.getImageData(x - 1, y - 3, 3, 7).data
              let intensity = 0
              for (let i = 0; i < data.length; i += 4) {
                intensity = Math.max(intensity, Math.min(data[i], data[i + 2]) - data[i + 1])
              }
              return intensity
            })
          },
          { image, geometry },
        )
        const [left, middle, right] = paint
        const measurement = { engine, javaScriptEnabled, label, paint, geometry }
        assert.equal(geometry.height, 0, JSON.stringify(measurement))
        assert.equal(geometry.markers, 0, JSON.stringify(measurement))
        if (label !== 'Single point without markers') {
          assert.ok(middle >= 200, JSON.stringify(measurement))
          assert.ok(
            left > 10 && left < 140 && right > 10 && right < 140,
            JSON.stringify(measurement),
          )
        } else {
          assert.ok(middle >= 100, JSON.stringify(measurement))
        }
        measurements.push(measurement)
      }
    } finally {
      await page.close()
    }
  }
  return { engine, fadedLines: measurements }
}
