import { useCallback, useState } from 'react'
import type { FormEvent } from 'react'
import { errorMessage } from '@/lib/error-message'

type Values = Record<string, string>
type Errors<T> = Partial<Record<keyof T, string>>

type UseFormOptions<T extends Values> = {
  initial: T
  /** Per-field rules. Cross-field checks go in `validateAll`. */
  rules?: { [K in keyof T]?: (value: string) => string | null }
  /** Runs after the per-field rules, for anything that needs several fields. */
  validateAll?: (values: T) => Errors<T>
  onSubmit: (values: T) => Promise<void> | void
}

/**
 * Form state with the least annoying validation timing:
 *
 * - nothing is flagged while a field is being filled in for the first time;
 * - a field is checked when it loses focus, which is when the person is done
 *   with it;
 * - once a field has an error, it is re-checked on every keystroke, so the
 *   message disappears the moment it is fixed rather than at the next blur;
 * - submitting checks everything and focuses the first field that fails.
 *
 * The submit error (a failed request) is kept apart from field errors: it
 * belongs to the form, not to any one input.
 */
export function useForm<T extends Values>({
  initial,
  rules,
  validateAll,
  onSubmit,
}: UseFormOptions<T>) {
  const [values, setValues] = useState<T>(initial)
  const [errors, setErrors] = useState<Errors<T>>({})
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const runField = useCallback(
    (field: keyof T, value: string) => rules?.[field]?.(value) ?? null,
    [rules],
  )

  const setField = useCallback(
    (field: keyof T, value: string) => {
      setValues((current) => ({ ...current, [field]: value }))
      // Only re-check what is already complaining: checking a pristine field
      // on every keystroke is how forms end up shouting at people mid-word.
      setErrors((current) => {
        if (!current[field]) return current
        const error = runField(field, value)
        if (error) return { ...current, [field]: error }
        const { [field]: _removed, ...rest } = current
        return rest as Errors<T>
      })
    },
    [runField],
  )

  const blurField = useCallback(
    (field: keyof T) => {
      setTouched((current) => ({ ...current, [field]: true }))
      const error = runField(field, values[field])
      setErrors((current) => {
        if (error) return { ...current, [field]: error }
        const { [field]: _removed, ...rest } = current
        return rest as Errors<T>
      })
    },
    [runField, values],
  )

  /**
   * Set and check in one step, for controls where picking a value is the whole
   * interaction: a calendar day, a listbox option. There is no later blur to
   * wait for, and waiting for one would leave a stale error on screen after the
   * value was already corrected.
   */
  const commitField = useCallback(
    (field: keyof T, value: string) => {
      setValues((current) => ({ ...current, [field]: value }))
      setTouched((current) => ({ ...current, [field]: true }))
      const error = runField(field, value)
      setErrors((current) => {
        if (error) return { ...current, [field]: error }
        const { [field]: _removed, ...rest } = current
        return rest as Errors<T>
      })
    },
    [runField],
  )

  function validate(): Errors<T> {
    const found: Errors<T> = {}
    for (const field of Object.keys(values) as (keyof T)[]) {
      const error = runField(field, values[field])
      if (error) found[field] = error
    }
    return { ...found, ...(validateAll?.(values) ?? {}) }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setFormError(null)

    const found = validate()
    if (Object.keys(found).length > 0) {
      setErrors(found)
      setTouched(
        Object.fromEntries(Object.keys(values).map((k) => [k, true])) as Partial<
          Record<keyof T, boolean>
        >,
      )
      // Send focus where the problem is, so a long form does not require
      // hunting for the one field that failed.
      const first = Object.keys(found)[0]
      document.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus()
      return
    }

    setSubmitting(true)
    try {
      await onSubmit(values)
    } catch (e) {
      setFormError(errorMessage(e))
    } finally {
      setSubmitting(false)
    }
  }

  /** Everything an input needs, so a form line stays one line. */
  function field(name: keyof T) {
    return {
      value: values[name],
      error: errors[name],
      'data-field': name as string,
      onChange: (
        event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
      ) => setField(name, event.target.value),
      onBlur: () => blurField(name),
    }
  }

  /** The same, for DatePicker and Select, which hand over a value not an event. */
  function choice(name: keyof T) {
    return {
      value: values[name],
      error: errors[name],
      'data-field': name as string,
      onChange: (value: string) => commitField(name, value),
      onBlur: () => blurField(name),
    }
  }

  return {
    values,
    errors,
    touched,
    formError,
    submitting,
    field,
    choice,
    setField,
    commitField,
    blurField,
    handleSubmit,
    setFormError,
  }
}
