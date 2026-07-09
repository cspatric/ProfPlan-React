import { SectionTitle } from '@/components/ui/SectionTitle'
import { Skeleton } from '@/components/ui/Skeleton'
import type { Plan } from '@/features/plans/types'
import { TeachingPlanCard } from './TeachingPlanCard'

/** "General" strip: the user's most recent teaching plans, across subjects. */
export function GeneralPlansSection({
  plans,
  loading,
}: {
  plans: Plan[]
  loading: boolean
}) {
  return (
    <section>
      <SectionTitle>General</SectionTitle>

      {/* The strip scrolls horizontally when the plans don't fit. */}
      <div className="mt-3 flex gap-4 overflow-x-auto pb-2">
        {loading
          ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-22 w-64 shrink-0" />)
          : plans.map((plan) => <TeachingPlanCard key={plan.id} plan={plan} />)}
      </div>
    </section>
  )
}
