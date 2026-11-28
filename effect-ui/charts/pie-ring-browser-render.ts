import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { PolarBrowserApp } from './pie-ring-browser-app'
const { html, state } = await Effect.runPromise(HtmlServer.renderToHtml(PolarBrowserApp, {}))
await Bun.write(
  new URL('./pie-ring-browser.html', import.meta.url),
  `<!doctype html><html><head><meta charset="utf-8"></head><body><div id="app">${html}</div><script id="state" type="application/json">${JSON.stringify(state).replaceAll('<', '\\u003c')}</script><script type="module" src="/pie-ring-browser-entry.ts"></script></body></html>`,
)
