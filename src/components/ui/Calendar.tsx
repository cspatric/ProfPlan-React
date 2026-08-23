import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/ui/Icon'
import { fromIso, toIso } from '@/lib/date'

type CalendarProps = {
  /** Selected day, ISO (YYYY-MM-DD), or empty. */
  value: string
  onSelect: (iso: string) => void
  /** Inclusive bounds, ISO. Days outside are shown but not selectable. */
  min?: string
  max?: string
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

const startOfMonth = (date: Date) => new Date(date.getFullYear(), date.getMonth(), 1, 12)

/** The 42 cells of a month grid: leading and trailing days included. */
function monthGrid(month: Date): Date[] {
  const first = startOfMonth(month)
  const start = new Date(first)
  start.setDate(first.getDate() - first.getDay())
  return Array.from({ length: 42 }, (_, i) => {
    const day = new Date(start)
    day.setDate(start.getDate() + i)
    return day
  })
}

export function Calendar({ value, onSelect, min, max }: CalendarProps) {
  const { t } = useTranslation()
  const selected = fromIso(value)
  const [month, setMonth] = useState(() => startOfMonth(selected ?? new Date()))

  const todayIso = toIso(new Date())
  const days = monthGrid(month)

  const outOfRange = (iso: string) => (min && iso < min) || (max && iso > max)

  return (
    <div className="p-3">
      <div className="mb-2 flex items-center justify-between">
        <button
          type="button"
          onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() - 1, 1, 12))}
          aria-label={t('common.previousMonth')}
          className="grid size-8 place-items-center rounded-full text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800"
        >
          <ChevronLeftIcon className="size-4" />
        </button>

        <p aria-live="polite" className="text-sm font-semibold text-neutral-800">
          {month.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
        </p>

        <button
          type="button"
          onClick={() => setMonth(new Date(month.getFullYear(), month.getMonth() + 1, 1, 12))}
          aria-label={t('common.nextMonth')}
          className="grid size-8 place-items-center rounded-full text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800"
        >
          <ChevronRightIcon className="size-4" />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-0.5 text-center">
        {WEEKDAYS.map((day, i) => (
          <span key={i} className="py-1 text-[0.65rem] font-medium text-neutral-400">
            {day}
          </span>
        ))}

        {days.map((day) => {
          const iso = toIso(day)
          const isCurrentMonth = day.getMonth() === month.getMonth()
          const isSelected = iso === value
          const disabled = Boolean(outOfRange(iso))

          return (
            <button
              key={iso}
              type="button"
              disabled={disabled}
              onClick={() => onSelect(iso)}
              aria-current={iso === todayIso ? 'date' : undefined}
              aria-pressed={isSelected}
              className={`grid size-9 place-items-center rounded-full text-sm transition ${
                isSelected
                  ? 'bg-brand-500 font-semibold text-white'
                  : disabled
                    ? 'cursor-not-allowed text-neutral-300'
                    : isCurrentMonth
                      ? 'text-neutral-700 hover:bg-brand-50'
                      : 'text-neutral-400 hover:bg-neutral-100'
              } ${iso === todayIso && !isSelected ? 'ring-brand-300 ring-1' : ''}`}
            >
              {day.getDate()}
            </button>
          )
        })}
      </div>
    </div>
  )
}
