/* @license Derived from Fluid Functionalism 200b4534. MIT. See NOTICE. */
import type { Html } from '@effect/ui/html'
import { Checkbox } from './checkbox.js'
import type { ShapeVariant } from './lib/shape.js'
import type { SizeVariant } from './lib/size.js'
import { cn } from './lib/utils.js'
export interface CheckboxGroupItem {
  readonly value: string
  readonly label: string
  readonly disabled?: boolean
  readonly indeterminate?: boolean
}
export interface CheckboxGroupProps<Msg> {
  readonly key: string
  readonly id: string
  readonly label: string
  readonly value: ReadonlyArray<string>
  readonly items: ReadonlyArray<CheckboxGroupItem>
  readonly onChangeRequested: (value: ReadonlyArray<string>) => NoInfer<Msg>
  readonly name?: string
  readonly disabled?: boolean
  readonly readOnly?: boolean
  readonly invalid?: boolean
  readonly describedBy?: string
  readonly form?: string
  readonly size?: SizeVariant
  readonly shape?: ShapeVariant
  readonly reducedMotion?: 'user' | 'always' | 'never'
  readonly className?: string
}
/** Native checkboxes retain individual form semantics; selection stays in the caller. */
export function CheckboxGroup<Msg>(h: Html.H<Msg>, props: CheckboxGroupProps<Msg>) {
  return h.fieldset
    .key(props.key)
    .id(props.id)
    .attrs({
      'aria-label': props.label,
      'aria-describedby': props.describedBy,
      'aria-invalid': props.invalid ? 'true' : undefined,
      'data-slot': 'fluid-checkbox-group',
      form: props.form,
    })
    .disabled(props.disabled === true)
    .class(
      cn(
        'relative m-0 flex w-72 max-w-full min-w-0 flex-col border-0 p-0 select-none',
        props.className,
      ),
    )
    .children(
      props.items.map((item) =>
        Checkbox(h, {
          key: item.value,
          props: {
            id: `${props.id}-${encodeURIComponent(item.value)}`,
            label: item.label,
            checked: props.value.includes(item.value),
            indeterminate: item.indeterminate ?? false,
            disabled: props.disabled === true || item.disabled === true,
            readOnly: props.readOnly ?? false,
            invalid: props.invalid ?? false,
            ...(props.describedBy === undefined ? {} : { describedBy: props.describedBy }),
            ...(props.name === undefined ? {} : { name: props.name }),
            value: item.value,
            ...(props.form === undefined ? {} : { form: props.form }),
            size: props.size ?? 'default',
            shape: props.shape ?? 'rounded',
            reducedMotion: props.reducedMotion ?? 'user',
            className: cn(
              'relative z-10 w-full hover:bg-hover focus-within:ring-1 focus-within:ring-[color:var(--focus-ring,#6B97FF)]',
              props.size === 'compact' ? 'min-h-7 px-2 py-2' : 'min-h-9 px-3 py-3',
              props.value.includes(item.value) && 'bg-active',
            ),
          },
          onEmit: {
            ChangeRequested: ({ checked }) =>
              props.onChangeRequested(
                checked
                  ? [...new Set([...props.value, item.value])]
                  : props.value.filter((value) => value !== item.value),
              ),
          },
        }),
      ),
    )
}
