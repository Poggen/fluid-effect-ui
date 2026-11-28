import type { Html } from '@effect/ui/html'
import { Select } from '@effect-ui-visuals/fluid/select'
import { Switch } from '@effect-ui-visuals/fluid/switch'
import type { Appearance } from './preferences'

export function playgroundSelect<Msg>(
  h: Html.H<Msg>,
  options: {
    readonly appearance: typeof Appearance.Type
    readonly label: string
    readonly value: string
    readonly open: boolean
    readonly items: ReadonlyArray<{ readonly value: string; readonly label: string }>
    readonly onOpen: (open: boolean) => Msg
    readonly onPick: (value: string) => Msg | undefined
  },
) {
  return h.div.class('flex min-w-0 items-center justify-between gap-2').children(
    h.span.class('text-site-body text-muted-foreground').children(options.label),
    Select(h, {
      key: options.label,
      ariaLabel: options.label,
      shape: options.appearance.shape,
      size: 'compact',
      variant: 'borderless',
      triggerClassName: 'min-w-0',
      props: { value: options.value, open: options.open, items: options.items },
      onEmit: {
        RequestedOpen: () => options.onOpen(true),
        RequestedClose: () => options.onOpen(false),
        Picked: ({ value }) => (typeof value === 'string' ? options.onPick(value) : undefined),
        Settled: () => undefined,
      },
    }),
  )
}

export function playgroundSwitch<Msg>(
  h: Html.H<Msg>,
  options: {
    readonly id: string
    readonly label: string
    readonly checked: boolean
    readonly disabled?: boolean
    readonly appearance: typeof Appearance.Type
    readonly onChange: (checked: boolean) => Msg
  },
) {
  return Switch(h, {
    key: options.id,
    props: {
      id: options.id,
      label: options.label,
      checked: options.checked,
      ...(options.disabled === undefined ? {} : { disabled: options.disabled }),
      size: 'compact',
      shape: options.appearance.shape,
      layout: 'settings-row',
    },
    onEmit: { ChangeRequested: ({ checked }) => options.onChange(checked) },
  })
}
