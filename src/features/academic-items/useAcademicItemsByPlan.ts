import { useCallback, useEffect, useRef, useState } from 'react'
import { errorMessage } from '@/lib/error-message'
import type { Module } from '@/features/modules/types'
import { academicItemsApi } from './api'
import type { AcademicItem } from './types'

/** An item plus the module it belongs to, which the feed shows as its label. */
export type PlanFeedItem = AcademicItem & { module: Module; moduleIndex: number }

const IN_PROGRESS = ['pending', 'processing']
const POLL_INTERVAL_MS = 4000
/**
 * How long to keep waiting on a plan whose modules carry no items at all.
 *
 * There is nothing to read a status from in that state, so the only signal is
 * the passage of time. Two minutes covers a normal fan-out; past that the
 * items are not coming, and spinning forever would be a lie.
 */
const MAX_EMPTY_POLLS = 30

/** An item the AI has not finished writing yet. */
export const isPending = (item: AcademicItem) =>
  IN_PROGRESS.includes(item.generationStatus ?? '')

/**
 * Every activity in a plan, in one stream.
 *
 * The backend lists items one module at a time, so this asks for all of them
 * at once and merges the answers. A plan has a handful of modules, so a
 * handful of parallel requests is cheaper than the dedicated endpoint it
 * would otherwise take.
 *
 * Order is module first, then date. The modules are already chronological, so
 * this reads as a calendar while keeping each module's activities together,
 * which is what lets the feed announce a module once instead of repeating it
 * on every entry.
 *
 * It keeps re-fetching while any item is still being written: the workers
 * fill them in after the plan is created, with nothing to notify the page.
 */
export function useAcademicItemsByPlan(modules: Module[]) {
  const [items, setItems] = useState<PlanFeedItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Modules arrive as a new array on every render of the caller; the ids are
  // what actually decides whether this needs to run again.
  const key = modules.map((m) => m.id).join(',')
  const modulesRef = useRef(modules)
  modulesRef.current = modules

  const reload = useCallback(async () => {
    const current = modulesRef.current
    const perModule = await Promise.all(
      current.map(async (module, moduleIndex) => {
        const list = await academicItemsApi.listByModule(module.id)
        return list.map((item) => ({ ...item, module, moduleIndex }))
      }),
    )
    const merged = perModule.flat().sort((a, b) => {
      if (a.moduleIndex !== b.moduleIndex) return a.moduleIndex - b.moduleIndex
      const byDate = (a.startsAt ?? '9999').localeCompare(b.startsAt ?? '9999')
      return byDate !== 0 ? byDate : a.title.localeCompare(b.title)
    })
    setItems(merged)
    return merged
  }, [])

  useEffect(() => {
    if (modulesRef.current.length === 0) {
      setItems([])
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)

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
  }, [key, reload])

  const [emptyPolls, setEmptyPolls] = useState(0)

  // Reset the patience when the plan changes.
  useEffect(() => {
    setEmptyPolls(0)
  }, [key])

  const stillEmpty = modules.length > 0 && items.length === 0
  const waiting = items.some(isPending) || (stillEmpty && emptyPolls < MAX_EMPTY_POLLS)

  useEffect(() => {
    if (!waiting || loading) return
    const id = setInterval(() => {
      setEmptyPolls((n) => n + 1)
      reload().catch(() => {
        // a failed poll is not worth reporting: the next one tries again
      })
    }, POLL_INTERVAL_MS)
    return () => clearInterval(id)
  }, [waiting, loading, reload])

  return {
    items,
    loading,
    error,
    /** True while something is still expected to arrive. */
    waiting,
    /** The wait on an empty plan ran out: nothing else is coming. */
    gaveUp: stillEmpty && emptyPolls >= MAX_EMPTY_POLLS,
  }
}
