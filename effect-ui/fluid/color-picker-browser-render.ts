import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { ColorPickerBrowserApp } from './color-picker-browser-app'
const { html, state } = await Effect.runPromise(HtmlServer.renderToHtml(ColorPickerBrowserApp, {}))
await Bun.write(
  new URL('./color-picker-browser.html', import.meta.url),
  `<!doctype html><html><head><meta charset="utf-8"></head><body><div id="app">${html}</div><script id="ssr-state" type="application/json">${JSON.stringify(state).replaceAll('<', '\\u003c')}</script><script type="module" src="/color-picker-browser-entry.ts"></script></body></html>`,
)
