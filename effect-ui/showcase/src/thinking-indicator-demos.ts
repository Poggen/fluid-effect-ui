import type { Html } from '@effect/ui/html'
import { ThinkingIndicator } from '@effect-ui-visuals/fluid/thinking-indicator'
import type { Appearance } from './preferences'

export function thinkingIndicatorDemos<Msg>(h: Html.H<Msg>, appearance: typeof Appearance.Type) {
  return ThinkingIndicator(h, {
    key: 'thinking-basic',
    props: { id: 'thinking-basic', size: appearance.size },
  })
}
