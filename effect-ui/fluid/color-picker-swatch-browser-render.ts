import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { ColorSwatchBrowserApp } from './color-picker-swatch-browser-app.js'
const { html, state } = await Effect.runPromise(HtmlServer.renderToHtml(ColorSwatchBrowserApp, {}))
await Bun.write(
  new URL('../../.audit/parity16/color/index.html', import.meta.url),
  `<!doctype html><html class="dark"><head><meta charset="utf-8"></head><body><div id="app">${html}</div><script id="ssr-state" type="application/json">${JSON.stringify(state).replaceAll('<', '\\u003c')}</script><script type="module" src="/effect-ui/fluid/color-picker-swatch-browser-entry.ts"></script></body></html>`,
)

const { ColorPickerBrowserApp } = await import('./color-picker-browser-app.js')
const drag = await Effect.runPromise(HtmlServer.renderToHtml(ColorPickerBrowserApp, {}))
await Bun.write(
  new URL('../../.audit/parity16/color/drag.html', import.meta.url),
  `<!doctype html><html><head><meta charset="utf-8"></head><body><div id="app">${drag.html}</div><script id="ssr-state" type="application/json">${JSON.stringify(drag.state).replaceAll('<', '\\u003c')}</script><script type="module" src="/effect-ui/fluid/color-picker-browser-entry.ts"></script></body></html>`,
)
