/* @license Derived from Fluid Functionalism cc276ca0. MIT, copyright 2026 Micka Touillaud. See NOTICE. */
import { Input as NativeInput } from '@effect/ui-kit'
import type { Html } from '@effect/ui/html'
import { shapeMap } from './lib/shape.js'
import { sizeMap } from './lib/size.js'
import { fontWeights } from './lib/font-weight.js'
import { cn } from './lib/utils.js'
import { formControlClasses, type FormControlProps } from './form-control.js'

export interface InputProps<Msg> extends FormControlProps<Msg> {
  /** Number steppers and file capability handles need their own scoped ports. */
  readonly type?: 'text' | 'email' | 'password' | 'search' | 'tel' | 'url' | 'date'
}

/** Native Effect UI input; the parent accepts or rejects each proposed value. */
export function Input<Msg>(h: Html.H<Msg>, props: InputProps<Msg>) {
  const size = sizeMap[props.size ?? 'default']
  return NativeInput(h, {
    props: { value: props.value, disabled: props.disabled },
    onUpdate: props.readOnly ? undefined : props.onUpdate,
  })
    .id(props.id)
    .prop('defaultValue', props.value)
    .attrs({
      type: props.type ?? 'text',
      readonly: props.readOnly ? '' : undefined,
      required: props.required ? '' : undefined,
      name: props.name,
      placeholder: props.placeholder,
      'aria-invalid': props.invalid ? 'true' : undefined,
      'aria-label': props.ariaLabel,
      'aria-describedby': props.describedBy,
      'data-slot': 'input',
    })
    .class(
      cn(
        formControlClasses,
        shapeMap[props.shape ?? 'rounded'].input,
        size.control,
        size.px,
        size.field,
        'file:mr-2 file:cursor-pointer file:border-0 file:bg-transparent file:p-0 file:font-[inherit] file:text-[length:inherit] file:text-foreground',
        props.className,
      ),
    )
    .style({ fontVariationSettings: fontWeights.normal })
}
