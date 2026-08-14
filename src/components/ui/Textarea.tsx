import { useId } from 'react'
import type { TextareaHTMLAttributes } from 'react'
import { Field } from '@/components/ui/Field'
import { controlClass } from '@/components/ui/control-class'

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  label: string
  error?: string
  hint?: string
  /** Shows a live count once the text passes four fifths of the limit. */
  maxLength?: number
}

export function Textarea({
  label,
  error,
  hint,
  className = '',
  maxLength,
  value,
  ...props
}: TextareaProps) {
  const id = useId()
  const errorId = `${id}-error`

  const length = typeof value === 'string' ? value.length : 0
  // Only worth showing when the limit is actually close: a counter on an empty
  // box reads as a demand for a long answer.
  const showCount = maxLength !== undefined && length > maxLength * 0.8

  return (
    <Field
      label={label}
      htmlFor={id}
      error={error}
      errorId={errorId}
      hint={showCount ? `${length} of ${maxLength} characters` : hint}
    >
      <textarea
        {...props}
        id={id}
        value={value}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`${controlClass(error)} resize-none ${className}`}
      />
    </Field>
  )
}
