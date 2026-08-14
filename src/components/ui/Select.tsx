import { useEffect, useId, useRef, useState } from 'react'
import { Field } from '@/components/ui/Field'
import { controlAdornment, controlClass } from '@/components/ui/control-class'
import { CheckIcon, ChevronDownIcon } from '@/components/ui/Icon'
import { Popover } from '@/components/ui/Popover'

export type Option = { value: string; label: string; hint?: string }

type SelectProps = {
  label: string
  options: Option[]
  value: string
  onChange: (value: string) => void
  onBlur?: () => void
  /** Shown when nothing is selected, and offered as the "clear" entry. */
  placeholder?: string
  error?: string
  hint?: string
  required?: boolean
  disabled?: boolean
  'data-field'?: string
}

/**
 * A listbox we draw ourselves.
 *
 * A native `<select>` drops the operating system's own menu on top of the
 * page, which ignores every token in the theme and cannot show a second line
 * of explanation per option. Levels like "Intermediate" need that line, so the
 * menu is ours.
 *
 * Focus stays on the button and the highlighted option is pointed at with
 * `aria-activedescendant`, which is the pattern that keeps Escape, outside
 * clicks and Tab behaving like they do on the native control.
 */
export function Select({
  label,
  options,
  value,
  onChange,
  onBlur,
  placeholder = 'Select an option',
  error,
  hint,
  required,
  disabled,
  'data-field': dataField,
}: SelectProps) {
  const id = useId()
  const errorId = `${id}-error`
  const listId = `${id}-list`

  const [open, setOpen] = useState(false)
  const [active, setActive] = useState(0)
  const listRef = useRef<HTMLUListElement>(null)

  // An optional field gets the placeholder as a real first row, so a choice
  // can be undone. Without it, opening the menu once is a one way door.
  const entries: Option[] = required ? options : [{ value: '', label: placeholder }, ...options]

  const selectedIndex = entries.findIndex((option) => option.value === value)
  const selected = value ? (entries[selectedIndex] ?? null) : null

  // Open on the current choice, not on the top of the list.
  useEffect(() => {
    if (open) setActive(selectedIndex >= 0 ? selectedIndex : 0)
  }, [open, selectedIndex])

  // Keep the highlighted row in view when arrowing through a long list.
  useEffect(() => {
    if (!open) return
    listRef.current?.children[active]?.scrollIntoView({ block: 'nearest' })
  }, [open, active])

  const close = (chosen = false) => {
    setOpen(false)
    if (!chosen) onBlur?.()
  }

  const pick = (option: Option) => {
    onChange(option.value)
    close(true)
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (!open) {
      if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
        event.preventDefault()
        setOpen(true)
      }
      return
    }

    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        setActive((i) => Math.min(i + 1, entries.length - 1))
        break
      case 'ArrowUp':
        event.preventDefault()
        setActive((i) => Math.max(i - 1, 0))
        break
      case 'Home':
        event.preventDefault()
        setActive(0)
        break
      case 'End':
        event.preventDefault()
        setActive(entries.length - 1)
        break
      case 'Enter':
      case ' ':
        event.preventDefault()
        if (entries[active]) pick(entries[active])
        break
      case 'Tab':
        // Tab moves on; the menu must not stay behind, floating over the page.
        close()
        break
      default:
        // Typeahead: jump to the first option starting with the typed letter,
        // the one habit people carry over from the native control.
        if (event.key.length === 1 && !event.metaKey && !event.ctrlKey) {
          const from = entries.findIndex((option) =>
            option.label.toLowerCase().startsWith(event.key.toLowerCase()),
          )
          if (from >= 0) setActive(from)
        }
    }
  }

  return (
    <Field label={label} htmlFor={id} error={error} errorId={errorId} hint={hint}>
      <div className="relative">
        <button
          type="button"
          id={id}
          data-field={dataField}
          disabled={disabled}
          role="combobox"
          aria-controls={listId}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-activedescendant={open ? `${id}-option-${active}` : undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          aria-required={required}
          onClick={() => (open ? close() : setOpen(true))}
          onKeyDown={onKeyDown}
          className={`${controlClass(error)} flex items-center justify-between gap-2 text-left disabled:cursor-not-allowed disabled:opacity-60 ${
            selected ? '' : 'text-neutral-400'
          }`}
        >
          <span className="truncate">{selected ? selected.label : placeholder}</span>
          <span className={controlAdornment}>
            <ChevronDownIcon className={`size-4 transition ${open ? 'rotate-180' : ''}`} />
          </span>
        </button>

        <Popover open={open} onClose={close} align="left" className="w-full min-w-56">
          <ul
            ref={listRef}
            id={listId}
            role="listbox"
            aria-label={label}
            className="max-h-64 overflow-y-auto p-1.5"
          >
            {entries.map((option, index) => {
              const isSelected = option.value === value
              return (
                <li
                  key={option.value}
                  id={`${id}-option-${index}`}
                  role="option"
                  aria-selected={isSelected}
                  onPointerDown={(event) => {
                    // The panel closes on pointerdown outside; taking the
                    // choice here keeps click and keyboard on the same path.
                    event.preventDefault()
                    pick(option)
                  }}
                  onPointerEnter={() => setActive(index)}
                  className={`rounded-control flex cursor-pointer items-start gap-2 px-3 py-2 transition ${
                    index === active ? 'bg-brand-50' : ''
                  }`}
                >
                  <span className="min-w-0 flex-1">
                    <span
                      className={`block truncate text-sm ${
                        isSelected ? 'text-brand-700 font-semibold' : 'text-neutral-700'
                      }`}
                    >
                      {option.label}
                    </span>
                    {option.hint && (
                      <span className="block text-xs text-neutral-400">{option.hint}</span>
                    )}
                  </span>
                  {isSelected && <CheckIcon className="text-brand-600 mt-0.5 size-4 shrink-0" />}
                </li>
              )
            })}
          </ul>
        </Popover>
      </div>
    </Field>
  )
}
