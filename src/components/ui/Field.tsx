import type { ReactNode } from 'react'

type FieldProps = {
  /** The id of the control, so the label points at it. */
  htmlFor?: string
  label: string
  error?: string
  /** Id for the error text, referenced by the control's aria-describedby. */
  errorId?: string
  hint?: string
  children: ReactNode
}

/**
 * The label, the control and the error message, in that order.
 *
 * Every field in the app is built from this, so a message always appears in
 * the same place with the same weight. The error is `role="alert"`, which is
 * what makes a screen reader announce it when it appears after a blur.
 */
export function Field({ htmlFor, label, error, errorId, hint, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-xs font-medium text-neutral-500">
        {label}
      </label>

      {children}

      {error ? (
        <p id={errorId} role="alert" className="text-xs text-red-600">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-neutral-400">{hint}</p>
      )}
    </div>
  )
}
