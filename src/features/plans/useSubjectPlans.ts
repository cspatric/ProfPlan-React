import { useEffect, useState } from 'react'
import { errorMessage } from '@/lib/error-message'
import { plansApi } from './api'
import type { Plan } from './types'

/**
 * The user's plans, with the subset for a specific subject already
 * filtered. The backend doesn't filter by subject (GET /plans doesn't
 * accept subject_id), so the full list is fetched once and filtered on the
 * client — used both by the "General" strip (all) and "My Study Plans"
 * (this subject only).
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

  return { all, forSubject, loading, error }
}
