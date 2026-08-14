import { useId } from 'react'
import type { ComponentPropsWithRef } from 'react'
import { Field } from '@/components/ui/Field'
import { controlClass } from '@/components/ui/control-class'

// `ref` is an ordinary prop in React 19, so a caller can hold on to the input
// itself (to focus it) without the component being wrapped in forwardRef.
type InputProps = ComponentPropsWithRef<'input'> & {
  label: string
  error?: string
  hint?: string
}

export function Input({ label, error, hint, className = '', ...props }: InputProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <Field label={label} htmlFor={id} error={error} errorId={errorId} hint={hint}>
      <input
        {...props}
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`${controlClass(error)} ${className}`}
      />
    </Field>
  )
}

type NumberInputProps = Omit<InputProps, 'type' | 'onChange'> & {
  value: string
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void
  min?: number
  max?: number
  /** Rendered inside the field, e.g. "minutes". */
  suffix?: string
}

/**
 * A whole number field.
 *
 * Not `type="number"`: that one silently swallows keystrokes, scrolls the
 * value when the wheel passes over it, and reports an unparseable entry as an
 * empty string, so the form cannot tell "left blank" from "typed nonsense".
 * This is a text field that refuses anything but digits as they are typed, and
 * carries `inputMode="numeric"` so phones still show the number pad.
 *
 * `min` and `max` reach the validation rules, not the input: a browser level
 * clamp would rewrite what someone typed instead of explaining the limit.
 */
export function NumberInput({
  label,
  error,
  hint,
  value,
  onChange,
  min,
  max,
  suffix,
  className = '',
  ...props
}: NumberInputProps) {
  const id = useId()
  const errorId = `${id}-error`

  return (
    <Field label={label} htmlFor={id} error={error} errorId={errorId} hint={hint}>
      <div className="relative">
        <input
          {...props}
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          value={value}
          onChange={(event) => {
            if (/^\d*$/.test(event.target.value)) onChange(event)
          }}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          aria-valuemin={min}
          aria-valuemax={max}
          className={`${controlClass(error)} ${suffix ? 'pr-20' : ''} ${className}`}
        />
        {suffix && (
          <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-xs text-neutral-400">
            {suffix}
          </span>
        )}
      </div>
    </Field>
  )
}
