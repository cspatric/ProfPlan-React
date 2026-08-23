import { useEffect, useState } from 'react'
import { documentsApi } from '@/features/documents/api'
import type { Document } from '@/features/documents/types'
import { plansApi } from '@/features/plans/api'
import type { Plan } from '@/features/plans/types'
import { fromIso } from '@/lib/date'
import { tabCache } from '@/lib/tab-cache'

/**
 * The figures behind the overview strip.
 *
 * Subjects are deliberately not fetched here: every screen that shows the
 * strip already has its own subject data on hand, so asking again would be a
 * second request for a list already in memory. The count is passed to the
 * strip by the page instead.
 *
 * Both endpoints return the whole account in one call, which is what makes
 * this two requests rather than one per subject.
 */
/** Last good answer, on the shared tab cache. See lib/tab-cache. */
const cache = tabCache<{ plans: Plan[]; documents: Document[] }>('overview:stats')

export function useOverviewStats() {
  const cached = cache.get()
  const [plans, setPlans] = useState<Plan[]>(cached?.plans ?? [])
  const [documents, setDocuments] = useState<Document[]>(cached?.documents ?? [])
  // Only the first ever load is a loading state. A revalidation happens under
  // figures that are already on screen and must not blank them.
  const [loading, setLoading] = useState(cached === undefined)

  useEffect(() => {
    let cancelled = false

    Promise.all([plansApi.list(), documentsApi.listAll()])
      .then(([planList, documentList]) => {
        cache.set({ plans: planList, documents: documentList })
        if (cancelled) return
        setPlans(planList)
        setDocuments(documentList)
      })
      // Swallowed on purpose. The strip is a summary of what the page below it
      // already shows: if it cannot load, the page still works, and an error
      // banner over a working screen would be noise. The pages keep their own
      // error handling for the data they actually need.
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  return { plans, documents, loading, ...derive(plans, documents) }
}

/** The same derivation, for a single subject's slice of the account. */
export function scopeToSubject(plans: Plan[], documents: Document[], subjectId: string) {
  const subjectPlans = plans.filter((plan) => plan.subjectId === subjectId)
  const subjectDocuments = documents.filter((document) => document.subjectId === subjectId)
  return {
    plans: subjectPlans,
    documents: subjectDocuments,
    ...derive(subjectPlans, subjectDocuments),
  }
}

function derive(plans: Plan[], documents: Document[]) {
  return {
    planCount: plans.length,
    documentCount: documents.length,
    indexedCount: documents.filter((document) => document.status === 'indexed').length,
    runningThisWeek: plans.filter(isRunningThisWeek).length,
  }
}

/**
 * A plan counts for this week when its calendar overlaps the current one at
 * all — not when it starts in it. A semester plan is what the teacher is
 * teaching right now, and a strip that showed zero because nothing happened
 * to begin on a Monday would be answering a question nobody asked.
 *
 * The week runs Monday to Sunday, and the bounds are compared at local noon
 * for the reason `fromIso` exists.
 */
function isRunningThisWeek(plan: Plan): boolean {
  const starts = fromIso(plan.startsAt)
  const ends = fromIso(plan.endsAt)
  if (!starts || !ends) return false

  const now = new Date()
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 12)
  // getDay() is 0 on Sunday, which is the end of this week and not the start
  // of the next one.
  monday.setDate(monday.getDate() - ((now.getDay() + 6) % 7))
  const sunday = new Date(monday)
  sunday.setDate(sunday.getDate() + 6)

  return starts <= sunday && ends >= monday
}
