import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { CartesianBrowserApp } from './bar-composed-browser-app'
const { html, state } = await Effect.runPromise(HtmlServer.renderToHtml(CartesianBrowserApp, {}))
await Bun.write(
  new URL('./bar-composed-browser.html', import.meta.url),
  `<!doctype html><html><head><meta charset="utf-8"><link rel="icon" href="data:,"></head><body><div id="app">${html}</div><script id="state" type="application/json">${JSON.stringify(state).replaceAll('<', '\\u003c')}</script><script type="module" src="/bar-composed-browser-entry.ts"></script></body></html>`,
)
