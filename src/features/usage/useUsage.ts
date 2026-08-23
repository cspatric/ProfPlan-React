import { useEffect, useState } from 'react'
import { errorMessage } from '@/lib/error-message'
import { usageApi } from './api'
import type { Usage } from './types'

/** This account's AI spend for the current calendar month. */
export function useUsage() {
  const [usage, setUsage] = useState<Usage | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    usageApi
      .getMine()
      .then((data) => {
        if (!cancelled) setUsage(data)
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

  return { usage, loading, error }
}
