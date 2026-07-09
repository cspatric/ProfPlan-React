import { useEffect, useState } from 'react'
import { errorMessage } from '@/lib/error-message'
import { subjectsApi } from './api'
import type { Subject } from './types'

export function useSubject(id: string) {
  const [subject, setSubject] = useState<Subject | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setLoading(true)

    subjectsApi
      .getSubject(id)
      .then((s) => {
        if (!cancelled) setSubject(s)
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
  }, [id])

  return { subject, loading, error }
}
