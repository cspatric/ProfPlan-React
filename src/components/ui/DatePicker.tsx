import { useId, useState } from 'react'
import { Calendar } from '@/components/ui/Calendar'
import { Field } from '@/components/ui/Field'
import { controlAdornment, controlClass } from '@/components/ui/control-class'
import { CalendarIcon } from '@/components/ui/Icon'
import { Popover } from '@/components/ui/Popover'
import { formatDay } from '@/lib/date'

type DatePickerProps = {
  label: string
  /** ISO (YYYY-MM-DD), or empty. */
  value: string
  onChange: (iso: string) => void
  onBlur?: () => void
  error?: string
  hint?: string
  min?: string
  max?: string
  required?: boolean
  /** Set by `useForm().field()`, used to focus the first failing field. */
  'data-field'?: string
}

/**
 * A date field that opens our own calendar.
 *
 * The native `<input type="date">` looks different in every browser and shows
 * the date in the operating system's locale, which is not always the one the
 * rest of the page uses. This shows one formatted, read only value and puts
 * the whole choice in the calendar, so there is no half typed date to parse.
 *
 * The button carries `data-field`, so the submit handler's focus call reaches
 * a real focusable element like it does for a plain input.
 */
export function DatePicker({
  label: fieldLabel,
  value,
  onChange,
  onBlur,
  error,
  hint,
  min,
  max,
  required,
  'data-field': dataField,
}: DatePickerProps) {
  const id = useId()
  const errorId = `${id}-error`
  const [open, setOpen] = useState(false)

  // Dismissing without choosing is this control's blur: the person looked at
  // the field and moved on. Choosing is not, because `onChange` already
  // validates the new value, and `onBlur` would re-check the previous one.
  const close = (chosen = false) => {
    setOpen(false)
    if (!chosen) onBlur?.()
  }

  return (
    <Field label={fieldLabel} htmlFor={id} error={error} errorId={errorId} hint={hint}>
      <div className="relative">
        <button
          type="button"
          id={id}
          data-field={dataField}
          onClick={() => (open ? close() : setOpen(true))}
          onKeyDown={(event) => {
            if (event.key === 'ArrowDown' && !open) {
              event.preventDefault()
              setOpen(true)
            }
          }}
          aria-haspopup="dialog"
          aria-expanded={open}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          aria-required={required}
          className={`${controlClass(error)} flex items-center justify-between text-left ${
            value ? '' : 'text-neutral-400'
          }`}
        >
          <span>{value ? formatDay(value) : 'Select a date'}</span>
          <span className={controlAdornment}>
            <CalendarIcon className="size-4" />
          </span>
        </button>

        <Popover open={open} onClose={close} align="left" className="w-[19rem]">
          <Calendar
            value={value}
            min={min}
            max={max}
            onSelect={(iso) => {
              onChange(iso)
              close(true)
            }}
          />
        </Popover>
      </div>
    </Field>
  )
}
