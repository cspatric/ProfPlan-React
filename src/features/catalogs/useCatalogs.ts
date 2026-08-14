import { useEffect, useState } from 'react'
import { errorMessage } from '@/lib/error-message'
import { catalogsApi } from './api'
import type { SubjectColor, SubjectIcon } from './types'

/**
 * The icon and colour catalogues, fetched together.
 *
 * They are always used together (one picker each, side by side) and both are
 * small and static, so one hook and two parallel requests beats two hooks that
 * each re-render the form on their own schedule.
 */
export function useCatalogs() {
  const [icons, setIcons] = useState<SubjectIcon[]>([])
  const [colors, setColors] = useState<SubjectColor[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    Promise.all([catalogsApi.listIcons(), catalogsApi.listColors()])
      .then(([fetchedIcons, fetchedColors]) => {
        if (cancelled) return
        setIcons(fetchedIcons)
        setColors(fetchedColors)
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

  return { icons, colors, loading, error }
}
