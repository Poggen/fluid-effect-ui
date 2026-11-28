import { Html } from '@effect/ui/html'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Select } from '@effect-ui-visuals/fluid/select'
import { Switch } from '@effect-ui-visuals/fluid/switch'
import { DateTime } from 'effect'
import type { Appearance } from './preferences'

type Presentation = Pick<typeof Appearance.Type, 'shape' | 'size'>
export const today = DateTime.makeUnsafe('2026-11-27T00:00:00.000Z')
export const bookedDays = [3, 4, 5, 11, 12].map((days) => DateTime.add(today, { days }))
export const datePresets = [7, 30].map((days) => ({
  id: String(days),
  label: `Next ${days} days`,
  value: { start: today, end: DateTime.add(today, { days: days - 1 }) },
}))
export const isBooked = (date: DateTime.Utc) =>
  bookedDays.some((value) => DateTime.formatIsoDate(value) === DateTime.formatIsoDate(date))

export const dateControlTitle = <Msg>(h: Html.H<Msg>, shuffle: Msg, shape: Presentation['shape']) =>
  h.div.class('flex items-center justify-between gap-2 border-b border-border px-2 pb-2').children(
    h.h2.class('text-site-caption font-medium').children('Playground variant'),
    Button(h, {
      shape,
      buttonSize: 'compact',
      variant: 'ghost',
      children: ['Shuffle'],
      onPress: shuffle,
    }),
  )

export function dateControlSelect<Msg>(
  h: Html.H<Msg>,
  props: Presentation & {
    id: string
    label: string
    value: string
    options: ReadonlyArray<readonly [value: string, label: string]>
    open: boolean
    disabled?: boolean
    onOpen: (open: boolean) => Msg
    onPick: (value: string) => Msg
  },
) {
  return h.div.class('flex min-w-0 items-center justify-between gap-2').children(
    h.span.class('shrink-0 text-sm text-muted-foreground').children(props.label),
    Select(h, {
      key: props.id,
      ariaLabel: props.label,
      shape: props.shape,
      size: props.size,
      variant: 'borderless',
      triggerClassName: 'min-w-0 max-w-[145px]',
      props: {
        id: props.id,
        open: props.open && !props.disabled,
        value: props.value,
        disabled: props.disabled,
        items: props.options.map(([value, label]) => ({ value, label })),
      },
      onEmit: {
        Picked: ({ value }) => (typeof value === 'string' ? props.onPick(value) : undefined),
        RequestedOpen: () => props.onOpen(true),
        RequestedClose: () => props.onOpen(false),
        Settled: () => undefined,
      },
    }),
  )
}

export function dateControlSwitch<Msg>(
  h: Html.H<Msg>,
  props: Presentation & {
    id: string
    label: string
    checked: boolean
    disabled?: boolean
    onToggle: (checked: boolean) => Msg
  },
) {
  return Switch(h, {
    key: props.id,
    props: {
      id: props.id,
      label: props.label,
      checked: props.checked,
      layout: 'settings-row',
      className: 'px-0',
      ...(props.disabled === undefined ? {} : { disabled: props.disabled }),
      shape: props.shape,
      size: props.size,
    },
    onEmit: ({ checked }) => props.onToggle(checked),
  })
}
