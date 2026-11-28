/* @license Derived from Fluid Functionalism 1f716642. MIT. See NOTICE. */
import { Mount, UiSchema } from '@effect/ui'
import { Html } from '@effect/ui/html'
import { Effect, Queue, Schema, Stream } from 'effect'
import { cn } from './lib/utils.js'

export const DateTextActions = {
  Typed: { value: Schema.String },
  Commit: { value: Schema.String },
  Cancel: {},
  Open: {},
  Reset: {},
}
const Message = UiSchema.TaggedEnum(DateTextActions)
const FieldEvents = UiSchema.TaggedEnum({
  Typed: { value: Schema.String },
  Committed: { value: Schema.String },
  Cancelled: {},
  OpenRequested: {},
})
export const BindTextSegment = Mount.makeStream(
  'FluidDatePicker/TextSegment',
  {
    args: { portalId: Schema.String, open: Schema.Boolean, display: Schema.String },
  },
  (input: HTMLInputElement, initial, changes) =>
    Stream.callback<typeof Message.Type>((queue) =>
      Effect.gen(function* () {
        let { portalId, display, open } = initial
        yield* Effect.acquireRelease(
          Effect.sync(() => {
            const publish = (message: typeof Message.Type) => Queue.offerUnsafe(queue, message)
            let keyboardArrival = false
            const keyboard = (event: KeyboardEvent) => {
              keyboardArrival = event.key === 'Tab'
            }
            const pointer = () => {
              keyboardArrival = false
            }
            const focused = () => {
              input.select()
              if (keyboardArrival) publish(Message.Open())
              keyboardArrival = false
            }
            const clicked = () => publish(Message.Open())
            const key = (event: KeyboardEvent) => {
              if (event.isComposing || (event.key !== 'Enter' && event.key !== 'Escape')) return
              event.preventDefault()
              event.stopPropagation()
              publish(
                event.key === 'Enter' ? Message.Commit({ value: input.value }) : Message.Cancel(),
              )
            }
            const blur = (event: FocusEvent) => {
              const portal = input.ownerDocument.getElementById(portalId)
              if (event.relatedTarget instanceof Node && portal?.contains(event.relatedTarget))
                return
              publish(Message.Commit({ value: input.value }))
            }
            input.ownerDocument.addEventListener('keydown', keyboard, true)
            input.ownerDocument.addEventListener('pointerdown', pointer, true)
            input.addEventListener('focus', focused)
            input.addEventListener('click', clicked)
            input.addEventListener('keydown', key)
            input.addEventListener('blur', blur)
            return () => {
              input.ownerDocument.removeEventListener('keydown', keyboard, true)
              input.ownerDocument.removeEventListener('pointerdown', pointer, true)
              input.removeEventListener('focus', focused)
              input.removeEventListener('click', clicked)
              input.removeEventListener('keydown', key)
              input.removeEventListener('blur', blur)
            }
          }),
          (release) => Effect.sync(release),
        )
        yield* Stream.runForEach(changes, (next) =>
          Effect.sync(() => {
            const reset =
              display !== next.display ||
              (open && !next.open && input.ownerDocument.activeElement !== input)
            portalId = next.portalId
            display = next.display
            open = next.open
            if (reset) Queue.offerUnsafe(queue, Message.Reset())
          }),
        ).pipe(Effect.forkScoped)
      }),
    ),
)

/** A single editable date/range segment, alongside the separate time segments. */
export const DatePickerTextField = Html.component({
  name: 'FluidDatePickerTextField',
  props: Schema.Struct({
    id: Schema.String,
    portalId: Schema.String,
    label: Schema.String,
    display: Schema.String,
    placeholder: Schema.String,
    open: Schema.Boolean,
    disabled: Schema.Boolean,
    readOnly: Schema.Boolean,
    className: Schema.String,
  }),
  model: Schema.Struct({ draft: Schema.NullOr(Schema.String) }),
  message: Message,
  events: FieldEvents,
  slots: ['sizer'],
  restore: false,
}).make({
  init: () => ({ draft: null }),
  update: {
    Typed: ($, { value }) =>
      $.props.open
        ? $.evolve({ draft: value }).emit(FieldEvents.Typed({ value }))
        : $.evolve({ draft: value }).emit(
            FieldEvents.OpenRequested(),
            FieldEvents.Typed({ value }),
          ),
    Commit: ($, { value }) => {
      if ($.props.disabled || $.props.readOnly) return $.evolve({ draft: null })
      return $.model.draft === null
        ? $.emit(FieldEvents.Cancelled())
        : $.evolve({ draft: null }).emit(FieldEvents.Committed({ value }))
    },
    Cancel: ($) => $.evolve({ draft: null }).emit(FieldEvents.Cancelled()),
    Open: ($) => ($.props.disabled ? $.model : $.emit(FieldEvents.OpenRequested())),
    Reset: ($) => $.evolve({ draft: null }),
  },
  view: (h, model) =>
    h.span
      .attr('data-slot', 'date-picker-text-segment')
      .class(cn('relative inline-grid min-w-0 text-left tabular-nums', h.props.className))
      .children(
        h.slots.sizer,
        h.span
          .attr('aria-hidden', 'true')
          .class('invisible col-start-1 row-start-1 whitespace-pre')
          .children(model.draft ?? (h.props.display || h.props.placeholder)),
        h.input
          .attrs({
            id: h.props.id,
            type: 'text',
            role: 'combobox',
            'aria-label': h.props.label,
            'aria-expanded': String(h.props.open),
            'aria-haspopup': 'dialog',
            'aria-controls': h.props.open ? h.props.portalId : undefined,
            autocomplete: 'off',
            spellcheck: 'false',
            size: '1',
            placeholder: h.props.placeholder,
          })
          .disabled(h.props.disabled)
          .attr('readonly', h.props.readOnly ? '' : undefined)
          .value(model.draft ?? h.props.display)
          .class(
            'col-start-1 row-start-1 w-full min-w-0 rounded-none bg-transparent p-0 text-left text-inherit outline-none placeholder:text-muted-foreground',
          )
          .on('input', Message.Typed)
          .onMount(
            BindTextSegment({
              portalId: h.props.portalId,
              open: h.props.open,
              display: h.props.display,
            }),
          ),
      ),
})
