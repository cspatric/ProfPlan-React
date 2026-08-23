import { useTranslation } from 'react-i18next'
import { Skeleton } from '@/components/ui/Skeleton'
import { useUsage } from '../useUsage'
import { formatUsd, meterState } from '../meter'

const FILL: Record<string, string> = {
  fine: 'bg-brand-500',
  close: 'bg-amber-500',
  exhausted: 'bg-red-600',
}

/**
 * What this account has spent on AI this month, and what is left.
 *
 * It is here rather than buried in a settings screen because it is the one
 * number that changes what the product will do: when it runs out, generating a
 * plan is refused at the door. Somebody who does not know that reads the
 * refusal as a bug.
 *
 * The check happens once per plan, not once per model call, so going slightly
 * past the cap is expected: a run that started finishes rather than leaving a
 * plan with three activities written and five empty.
 */
export function UsageMeter() {
  const { t } = useTranslation()
  const { usage, loading, error } = useUsage()

  if (loading) {
    return (
      <div className="rounded-card bg-surface p-4">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-3 h-2 w-full" />
        <Skeleton className="mt-3 h-3 w-52" />
      </div>
    )
  }

  // No banner and no zeroes. A meter that cannot load says so in a line: the
  // rest of the page is about the account, and inventing "$0.00 spent" would
  // be a claim, not a placeholder.
  if (error || !usage) {
    return (
      <div className="rounded-card bg-surface p-4">
        <p className="text-sm text-neutral-500">
          {t('usage.unavailable')}
        </p>
      </div>
    )
  }

  const { percent, level } = meterState(usage)

  return (
    <div className="rounded-card bg-surface p-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-sm font-semibold text-neutral-800">
          {formatUsd(usage.spentUsd)}
          {percent !== null && (
            <span className="font-normal text-neutral-500">
              {' '}
              of {formatUsd(usage.budgetUsd)}
            </span>
          )}
        </p>

        {percent !== null && (
          <p className="text-xs font-medium text-neutral-500">
            {Math.round(percent)}% used
          </p>
        )}
      </div>

      {percent === null ? (
        <p className="mt-2 text-xs text-neutral-500">
          {t('usage.noCap')}
        </p>
      ) : (
        <>
          <div
            role="progressbar"
            aria-valuenow={Math.round(percent)}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={t('usage.meterLabel')}
            className="mt-2 h-2 w-full overflow-hidden rounded-full bg-neutral-200"
          >
            {/* Width is the only thing that varies, so it is the only thing
                inline. A minimum of a couple of percent keeps a first, tiny
                spend visible instead of drawing nothing at all. */}
            <div
              className={`h-full rounded-full transition-[width] duration-500 ${FILL[level]}`}
              style={{ width: `${percent > 0 ? Math.max(percent, 2) : 0}%` }}
            />
          </div>

          <p className="mt-2 text-xs text-neutral-500">
            {level === 'exhausted' ? (
              <span className="font-medium text-red-700">
                {t('usage.exhausted')}
              </span>
            ) : (
              <>
                <span className="font-medium text-neutral-700">
                  {formatUsd(usage.remainingUsd ?? 0)} left
                </span>{' '}
                this month. Resets on the 1st.
              </>
            )}
          </p>
        </>
      )}
    </div>
  )
}
