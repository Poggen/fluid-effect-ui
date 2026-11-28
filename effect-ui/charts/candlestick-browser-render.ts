import { HtmlServer } from '@effect/ui/html'
import { Effect } from 'effect'
import { CandlestickBrowserApp } from './candlestick-browser-app'
const { html, state } = await Effect.runPromise(HtmlServer.renderToHtml(CandlestickBrowserApp, {}))
await Bun.write(
  new URL('./candlestick-browser.html', import.meta.url),
  `<!doctype html><html><head><meta charset="utf-8"></head><body><div id="app">${html}</div><script id="state" type="application/json">${JSON.stringify(state).replaceAll('<', '\\u003c')}</script><script type="module" src="/candlestick-browser-entry.ts"></script></body></html>`,
)
