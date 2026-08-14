import { useId } from 'react'

export type CheckboxOption<T extends string> = {
  value: T
  label: string
  hint?: string
}

type CheckboxGroupProps<T extends string> = {
  label: string
  options: CheckboxOption<T>[]
  selected: T[]
  onChange: (values: T[]) => void
  error?: string
  hint?: string
  /** Shown above the list, e.g. "Select all" / "Clear". */
  emptyMeans?: string
}

/**
 * Several choices from a fixed list.
 *
 * Not the Select with a `multiple` flag: a listbox that stays open while you
 * tick things is a different control with different keyboard rules, and
 * squeezing both behaviours into one component makes each of them worse. A
 * group of checkboxes is also what a screen reader already knows how to read.
 */
export function CheckboxGroup<T extends string>({
  label,
  options,
  selected,
  onChange,
  error,
  hint,
  emptyMeans,
}: CheckboxGroupProps<T>) {
  const id = useId()
  const errorId = `${id}-error`
  const all = selected.length === options.length

  const toggle = (value: T) =>
    onChange(
      selected.includes(value) ? selected.filter((v) => v !== value) : [...selected, value],
    )

  return (
    <fieldset
      className="flex flex-col gap-2 border-0 p-0"
      aria-describedby={error ? errorId : undefined}
    >
      <div className="flex items-center justify-between gap-3">
        <legend className="text-xs font-medium text-neutral-500">{label}</legend>
        <button
          type="button"
          onClick={() => onChange(all ? [] : options.map((o) => o.value))}
          className="text-brand-600 text-xs font-medium hover:underline"
        >
          {all ? 'Clear all' : 'Select all'}
        </button>
      </div>

      {selected.length === 0 && emptyMeans && (
        <p className="text-xs text-neutral-400">{emptyMeans}</p>
      )}

      <div className="grid gap-1.5 sm:grid-cols-2">
        {options.map((option) => {
          const checked = selected.includes(option.value)
          return (
            <label
              key={option.value}
              className={`rounded-control flex cursor-pointer items-start gap-2.5 px-3 py-2 transition ${
                checked ? 'bg-brand-50' : 'bg-surface-muted hover:bg-brand-50/50'
              }`}
            >
              <input
                type="checkbox"
                checked={checked}
                onChange={() => toggle(option.value)}
                className="accent-brand-500 mt-0.5 size-4 shrink-0"
              />
              <span className="min-w-0">
                <span className="block text-sm text-neutral-800">{option.label}</span>
                {option.hint && (
                  <span className="block text-xs text-neutral-500">{option.hint}</span>
                )}
              </span>
            </label>
          )
        })}
      </div>

      {error ? (
        <p id={errorId} role="alert" className="text-xs text-red-600">
          {error}
        </p>
      ) : (
        hint && <p className="text-xs text-neutral-400">{hint}</p>
      )}
    </fieldset>
  )
}
