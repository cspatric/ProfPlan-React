import { useCallback, useEffect, useState } from 'react'
import { errorMessage } from '@/lib/error-message'
import { tabCache } from '@/lib/tab-cache'
import { plansApi } from './api'
import type { Plan } from './types'

// One entry for the account, not one per subject: the endpoint returns every
// plan and the filtering happens here, so every subject page reads the same
// cached list.
const cache = tabCache<Plan[]>('plans:all')

/**
 * A subject's plans. The backend doesn't filter by subject (GET /plans
 * doesn't accept subject_id), so the full list is fetched once and
 * filtered on the client.
 */
export function useSubjectPlans(subjectId: string) {
  const [all, setAll] = useState<Plan[]>(cache.get() ?? [])
  const [loading, setLoading] = useState(cache.get() === undefined)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    plansApi
      .list()
      .then((list) => {
        cache.set(list)
        if (!cancelled) setAll(list)
      })
      .catch((e) => {
        if (!cancelled) setError(errorMessage(e))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  const forSubject = all.filter((p) => p.subjectId === subjectId)

  const remove = useCallback(async (id: string) => {
    await plansApi.remove(id)
    setAll((current) => {
      const next = current.filter((plan) => plan.id !== id)
      cache.set(next)
      return next
    })
  }, [])

  return { forSubject, loading, error, remove }
}
