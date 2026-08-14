import { useCallback, useEffect, useState } from 'react'
import { errorMessage } from '@/lib/error-message'
import { plansApi } from './api'
import type { Plan } from './types'

/**
 * A subject's plans. The backend doesn't filter by subject (GET /plans
 * doesn't accept subject_id), so the full list is fetched once and
 * filtered on the client.
 */
export function useSubjectPlans(subjectId: string) {
  const [all, setAll] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    plansApi
      .list()
      .then((list) => {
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
    setAll((current) => current.filter((plan) => plan.id !== id))
  }, [])

  return { forSubject, loading, error, remove }
}
