import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { TimeSeriesBrowserApp } from './time-series-browser-app'
const { html, state } = await Effect.runPromise(HtmlServer.renderToHtml(TimeSeriesBrowserApp, {}))
await Bun.write(
  new URL('./time-series-browser.html', import.meta.url),
  `<!doctype html><html><head><meta charset="utf-8"></head><body><div id="app">${html}</div><script id="state" type="application/json">${JSON.stringify(state).replaceAll('<', '\\u003c')}</script><script type="module" src="/time-series-browser-entry.ts"></script></body></html>`,
)
