import { useEffect, useState } from 'react'
import { academicItemsApi } from './api'
import type { ItemSource } from './types'

/**
 * The passages an activity was written from.
 *
 * Loaded apart from the item because it answers a different question and is
 * only asked on this one page. `loaded` is kept separate from an empty array
 * on purpose: "no sources" is a real, meaningful answer here, and drawing it
 * before the request has come back would tell the reader the activity was
 * invented when it was not.
 */
export function useItemSources(itemId: string, ready: boolean) {
  const [sources, setSources] = useState<ItemSource[]>([])
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!itemId || !ready) return
    let cancelled = false
    setLoaded(false)

    academicItemsApi
      .sources(itemId)
      .then((found) => {
        if (!cancelled) {
          setSources(found)
          setLoaded(true)
        }
      })
      // A failure leaves the panel out entirely rather than claiming the
      // activity has no sources, which would be the wrong thing to say.
      .catch(() => undefined)

    return () => {
      cancelled = true
    }
  }, [itemId, ready])

  return { sources, loaded }
}
