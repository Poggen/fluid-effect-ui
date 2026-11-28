import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { LegendBrowserApp } from './legend-browser-app'
const { html, state } = await Effect.runPromise(HtmlServer.renderToHtml(LegendBrowserApp, {}))
await Bun.write(
  new URL('./legend-browser.html', import.meta.url),
  `<!doctype html><html><head><meta charset="utf-8"></head><body><div id="app">${html}</div><script id="state" type="application/json">${JSON.stringify(state).replaceAll('<', '\\u003c')}</script><script type="module" src="/legend-browser-entry.ts"></script></body></html>`,
)
