/* @license Adapted from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Tooltip, TooltipGroup } from '@effect-ui-visuals/fluid/tooltip'
import { Button } from '@effect-ui-visuals/fluid/button'
import { Schema } from 'effect'
import { Appearance } from './preferences'

const Message = UiSchema.TaggedEnum({
  Opened: { id: Schema.String },
  Closed: { id: Schema.String },
})
const horizontal = [
  { id: 'filter', label: 'Filter', path: 'M4 7h16M7 12h10m-7 5h4' },
  {
    id: 'columns',
    label: 'Columns',
    path: 'M3 6h3m4 0h11m-14-3v6M3 12h11m4 0h3m-6-3v6M3 18h3m4 0h11m-14-3v6',
  },
  {
    id: 'search',
    label: 'Search components',
    path: 'M16 16l4 4m-3-9a6 6 0 1 0-12 0 6 6 0 0 0 12 0Z',
  },
]
const vertical = [
  { id: 'select', label: 'Select', path: 'm4 4 7 17 2-7 7-2-16-8Z' },
  { id: 'draw', label: 'Draw', path: 'm15 5 4 4m-2-7 5 5-13 13H4v-5L17 2Z' },
  { id: 'rectangle', label: 'Rectangle', path: 'M4 4h16v16H4Z' },
  { id: 'text', label: 'Text', path: 'M4 7V4h16v3m-8-3v16m-4 0h8' },
]
const icon = <Msg>(h: Html.H<Msg>, d: string) =>
  h.svg
    .attrs({
      width: '16',
      height: '16',
      viewBox: '0 0 24 24',
      fill: 'none',
      stroke: 'currentColor',
      'stroke-width': '1.5',
      'stroke-linecap': 'round',
      'stroke-linejoin': 'round',
      'aria-hidden': 'true',
    })
    .children(h.path.attr('d', d))

export const TooltipSpecimen = Html.component({
  name: 'Showcase.TooltipSpecimen',
  props: Schema.Struct({ appearance: Appearance, variant: Schema.String }),
  model: Schema.NullOr(Schema.String),
  message: Message,
}).make({
  init: () => null,
  update: {
    Opened: ($, { id }) => $.set(id),
    Closed: ($, { id }) => $.set($.model === id ? null : $.model),
  },
  view: (h, active) => {
    const {
      appearance: { shape, size },
      variant,
    } = h.props
    const events = (id: string) => ({
      RequestedOpen: () => Message.Opened({ id }),
      RequestedClose: () => Message.Closed({ id }),
    })
    if (variant === 'group' || variant === 'vertical-group' || variant === 'shortcut') {
      const rows = variant === 'vertical-group' ? vertical : horizontal
      return TooltipGroup(h, {
        key: variant,
        className:
          variant === 'vertical-group'
            ? 'flex flex-col gap-1'
            : variant === 'shortcut'
              ? 'flex flex-wrap items-center justify-center gap-4'
              : 'flex gap-1',
        render: (tooltip) =>
          variant === 'shortcut'
            ? [
                { id: 'Save', shortcut: '⌘S' },
                { id: 'Close', shortcut: 'Esc' },
              ].map(({ id, shortcut }) =>
                tooltip({
                  key: id,
                  shape,
                  label: id,
                  shortcut,
                  props: { open: active === id, describesTrigger: true },
                  onEmit: events(id),
                  trigger: (parts) =>
                    parts.trigger(
                      Button(h, {
                        shape,
                        buttonSize: size,
                        variant: id === 'Save' ? 'primary' : 'secondary',
                        children: [id],
                      }),
                    ),
                }),
              )
            : rows.map(({ id, label, path }) =>
                tooltip({
                  key: id,
                  shape,
                  label,
                  props: {
                    open: active === id,
                    side: variant === 'vertical-group' ? 'right' : 'top',
                  },
                  onEmit: events(id),
                  trigger: (parts) =>
                    parts.trigger(
                      Button(h, {
                        shape,
                        buttonSize: size === 'compact' ? 'icon-compact' : 'icon',
                        variant: 'ghost',
                        ariaLabel: label,
                        children: [icon(h, path)],
                      }),
                    ),
                }),
              ),
      })
    }
    if (variant === 'cursor')
      return h.div.class('flex flex-wrap items-center justify-center gap-6').children(
        (['x', 'y'] as const).map((axis) =>
          Tooltip(h, {
            key: axis,
            shape,
            label: 'Following ' + axis,
            followCursor: axis,
            props: {
              open: active === axis,
              describesTrigger: true,
              side: axis === 'x' ? 'top' : 'right',
            },
            onEmit: events(axis),
            trigger: (parts) =>
              parts
                .trigger(h.button.attr('type', 'button'))
                .class(
                  'flex cursor-default items-center justify-center rounded-lg border border-border text-[12px] text-muted-foreground ' +
                    (axis === 'x' ? 'h-12 w-64 max-w-full' : 'h-40 w-12'),
                )
                .children(
                  h.span
                    .class(axis === 'x' ? '' : 'rotate-90 whitespace-nowrap')
                    .children('Move along me'),
                ),
          }),
        ),
      )
    const side = variant === 'right' || variant === 'left' || variant === 'bottom' ? variant : 'top'
    const label =
      variant === 'basic'
        ? 'Save your changes'
        : variant === 'rich'
          ? 'Save changes'
          : variant === 'instant'
            ? 'Instant'
            : variant === 'slow'
              ? 'Slow'
              : side[0]?.toUpperCase() + side.slice(1)
    return Tooltip(h, {
      key: 'tooltip-' + variant,
      shape,
      label,
      ...(variant === 'rich' ? { description: 'Updates the draft on every device' } : {}),
      props: {
        open: active === variant,
        describesTrigger: true,
        side,
        ...(variant === 'instant' ? { delay: 0 } : variant === 'slow' ? { delay: 500 } : {}),
      },
      onEmit: events(variant),
      trigger: (parts) =>
        parts.trigger(
          Button(h, {
            shape,
            buttonSize: size,
            variant: variant === 'basic' || variant === 'rich' ? 'primary' : 'secondary',
            children: [
              variant === 'basic'
                ? 'Hover me'
                : variant === 'rich'
                  ? 'Save'
                  : variant === 'instant'
                    ? 'No delay'
                    : variant === 'slow'
                      ? '500ms delay'
                      : label,
            ],
          }),
        ),
    })
  },
})
