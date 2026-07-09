import { useEffect, useState } from 'react'
import { errorMessage } from '@/lib/error-message'
import { modulesApi } from './api'
import type { Module } from './types'

/** A plan's modules, sorted by start date. */
export function useModulesByPlan(planId: string) {
  const [modules, setModules] = useState<Module[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!planId) {
      setModules([])
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)

    modulesApi
      .listByPlan(planId)
      .then((list) => {
        if (!cancelled) {
          setModules([...list].sort((a, b) => a.startAt.localeCompare(b.startAt)))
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
  }, [planId])

  return { modules, loading, error }
}
