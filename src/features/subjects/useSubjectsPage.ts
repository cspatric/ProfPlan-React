import { useEffect, useState } from 'react'
import { plansApi } from '@/features/plans/api'
import type { Plan } from '@/features/plans/types'
import { errorMessage } from '@/lib/error-message'
import { subjectsApi } from './api'
import type { Subject } from './types'

type State = {
  subjects: Subject[]
  plans: Plan[]
  loading: boolean
  error: string | null
}

/** Loads the data for both sections of the subjects screen. */
export function useSubjectsPage(): State {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [plans, setPlans] = useState<Plan[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    Promise.all([subjectsApi.listSubjects(), plansApi.list()])
      .then(([subjectList, planList]) => {
        if (cancelled) return
        setSubjects(subjectList)
        setPlans(planList)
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

  return { subjects, plans, loading, error }
}
