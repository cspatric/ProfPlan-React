import { useCallback, useEffect, useRef, useState } from 'react'
import { errorMessage } from '@/lib/error-message'
import { modulesApi } from './api'
import type { Module } from './types'

const POLL_INTERVAL_MS = 4000

/**
 * How long to keep waiting for the modules of a plan that has none.
 *
 * The planner runs in a worker and takes up to a minute; three minutes covers
 * a slow one and a retry. Past that the roadmap is not coming, and a page that
 * spun forever would be claiming otherwise.
 */
const MAX_EMPTY_POLLS = 45

/**
 * A plan's modules, sorted by start date.
 *
 * A plan is created before its roadmap exists: the drafting is queued and the
 * modules appear when the worker finishes. So an empty answer is not the end
 * of the story, and this keeps asking until they arrive or until waiting stops
 * being honest.
 */
export function useModulesByPlan(planId: string) {
  const [modules, setModules] = useState<Module[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [emptyPolls, setEmptyPolls] = useState(0)

  const reload = useCallback(async () => {
    const list = await modulesApi.listByPlan(planId)
    setModules([...list].sort((a, b) => a.startAt.localeCompare(b.startAt)))
  }, [planId])

  const reloadRef = useRef(reload)
  reloadRef.current = reload

  useEffect(() => {
    if (!planId) {
      setModules([])
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setEmptyPolls(0)

    reload()
      .catch((e) => {
        if (!cancelled) setError(errorMessage(e))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [planId, reload])

  const waiting = !loading && modules.length === 0 && emptyPolls < MAX_EMPTY_POLLS

  useEffect(() => {
    if (!waiting) return

    const id = setInterval(() => {
      setEmptyPolls((n) => n + 1)
      reloadRef.current().catch(() => {
        // A failed poll is not worth reporting: the next one tries again.
      })
    }, POLL_INTERVAL_MS)

    return () => clearInterval(id)
  }, [waiting])

  return {
    modules,
    loading,
    error,
    /** True while the roadmap is still expected to arrive. */
    drafting: waiting,
    /** The wait ran out: no roadmap is coming for this plan. */
    gaveUp: !loading && modules.length === 0 && emptyPolls >= MAX_EMPTY_POLLS,
  }
}
