import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { ChoroplethBrowserApp } from './choropleth-browser-app'
const { html, state } = await Effect.runPromise(HtmlServer.renderToHtml(ChoroplethBrowserApp, {}))
await Bun.write(
  new URL('./choropleth-browser.html', import.meta.url),
  `<!doctype html><html><head><meta charset="utf-8"></head><body><div id="app">${html}</div><script id="state" type="application/json">${JSON.stringify(state).replaceAll('<', '\\u003c')}</script><script type="module" src="/choropleth-browser-entry.ts"></script></body></html>`,
)
