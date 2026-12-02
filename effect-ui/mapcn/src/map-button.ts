import type { Html } from 'effect/ui/html'
import { Button, type ButtonProps } from '@effect-ui-visuals/fluid/button'
import { OverlayButton } from './overlays/behaviors'

interface MapButtonProps<Msg, R> extends Omit<ButtonProps<Msg, R>, 'onPress'> {
  readonly key: string
  readonly onPress: NoInfer<Msg>
  readonly expanded?: boolean
}

export function MapButton<Msg, R = never>(h: Html.H<Msg>, options: MapButtonProps<Msg, R>) {
  const { key, onPress, expanded, ...props } = options
  return OverlayButton<Msg, R>(h, {
    key,
    props: {
      disabled: props.disabled === true || props.loading === true,
      type: props.type ?? 'button',
    },
    onEmit: { Action: () => onPress },
    view: (parts) =>
      parts.root(
        Button(h, props).attr(
          'aria-expanded',
          expanded === undefined ? undefined : expanded ? 'true' : 'false',
        ),
      ),
  })
}
