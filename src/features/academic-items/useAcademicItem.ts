import { useCallback, useEffect, useState } from 'react'
import { errorMessage } from '@/lib/error-message'
import { academicItemsApi } from './api'
import { isPending } from './useAcademicItemsByPlan'
import type { AcademicItem } from './types'

const POLL_INTERVAL_MS = 4000

/**
 * One academic item, for its own page.
 *
 * Keeps checking while the worker is still writing it, so opening an activity
 * from the queue and waiting there actually shows the material when it lands.
 */
export function useAcademicItem(itemId: string) {
  const [item, setItem] = useState<AcademicItem | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const reload = useCallback(
    () => academicItemsApi.getById(itemId).then(setItem),
    [itemId],
  )

  useEffect(() => {
    if (!itemId) {
      setItem(null)
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    academicItemsApi
      .getById(itemId)
      .then((found) => {
        if (!cancelled) setItem(found)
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
  }, [itemId])

  const waiting = Boolean(item && isPending(item))

  useEffect(() => {
    if (!waiting) return
    const id = setInterval(() => {
      reload().catch(() => {
        // a failed poll is not worth reporting: the next one tries again
      })
    }, POLL_INTERVAL_MS)
    return () => clearInterval(id)
  }, [waiting, reload])

  return { item, loading, error, waiting }
}
