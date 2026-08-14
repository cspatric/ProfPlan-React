import { useCallback, useEffect, useState } from 'react'
import { errorMessage } from '@/lib/error-message'
import { subjectsApi } from './api'
import type { Subject } from './types'

type State = {
  subjects: Subject[]
  loading: boolean
  error: string | null
  remove: (id: string) => Promise<void>
}

/** Loads the subjects screen data. */
export function useSubjectsPage(): State {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    subjectsApi
      .listSubjects()
      .then((subjectList) => {
        if (!cancelled) setSubjects(subjectList)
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

  // Dropped from the list only after the server confirms. Removing it first
  // and putting it back on failure shows a deletion that did not happen.
  const remove = useCallback(async (id: string) => {
    await subjectsApi.removeSubject(id)
    setSubjects((current) => current.filter((subject) => subject.id !== id))
  }, [])

  return { subjects, loading, error, remove }
}
