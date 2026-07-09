import { useEffect, useState } from 'react'
import { errorMessage } from '@/lib/error-message'
import { academicItemsApi } from './api'
import type { AcademicItem } from './types'

/** A module's academic items (materials/activities). */
export function useAcademicItemsByModule(moduleId: string) {
  const [items, setItems] = useState<AcademicItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!moduleId) {
      setItems([])
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)

    academicItemsApi
      .listByModule(moduleId)
      .then((list) => {
        if (!cancelled) {
          // Items with no date set (appliesAt null) go to the end of the list.
          setItems(
            [...list].sort((a, b) => (a.appliesAt ?? '9999').localeCompare(b.appliesAt ?? '9999')),
          )
        }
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
  }, [moduleId])

  return { items, loading, error }
}
