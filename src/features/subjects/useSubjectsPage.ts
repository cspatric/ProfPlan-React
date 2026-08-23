import { useCallback, useEffect, useState } from 'react'
import { errorMessage } from '@/lib/error-message'
import { tabCache } from '@/lib/tab-cache'
import { subjectsApi } from './api'
import type { Subject } from './types'

// Stale-while-revalidate: coming back to this screen paints the list it had
// before, so navigating away and back does not blank the grid to skeletons and
// refill it. The request still goes out every time.
const cache = tabCache<Subject[]>('subjects:list')

type State = {
  subjects: Subject[]
  loading: boolean
  error: string | null
  remove: (id: string) => Promise<void>
}

/** Loads the subjects screen data. */
export function useSubjectsPage(): State {
  const [subjects, setSubjects] = useState<Subject[]>(cache.get() ?? [])
  // Only a first visit is a loading state. A revalidation happens underneath
  // cards that are already on screen and must not replace them with skeletons.
  const [loading, setLoading] = useState(cache.get() === undefined)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    subjectsApi
      .listSubjects()
      .then((subjectList) => {
        cache.set(subjectList)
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
    setSubjects((current) => {
      const next = current.filter((subject) => subject.id !== id)
      // The cache has to follow, or navigating away and back would bring the
      // deleted subject back for as long as the refetch takes.
      cache.set(next)
      return next
    })
  }, [])

  return { subjects, loading, error, remove }
}
