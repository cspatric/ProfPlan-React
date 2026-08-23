import { useEffect, useState } from 'react'
import { academicItemsApi } from './api'
import type { ItemFigure } from './types'

/**
 * The illustrations of an activity.
 *
 * Fetched apart from the item for the same reason the sources are: it answers a
 * different question and only this page asks it. Unlike the sources there is no
 * `loaded` flag, because nothing is drawn for "no figures" — an activity with
 * none simply has none, and the body renders the same either way.
 *
 * The body is rendered as soon as it arrives, without waiting for this. An
 * image that resolves a moment later appears in place; blocking the whole
 * activity on its pictures would make the slower half decide when the faster
 * half is readable.
 */
export function useItemFigures(itemId: string, ready: boolean) {
  const [figures, setFigures] = useState<ItemFigure[]>([])

  useEffect(() => {
    if (!itemId || !ready) return
    let cancelled = false

    academicItemsApi
      .figures(itemId)
      .then((found) => {
        if (!cancelled) setFigures(found)
      })
      // A failure leaves the figures out. The activity is the text; losing an
      // illustration is not worth an error message over the material itself.
      .catch(() => undefined)

    return () => {
      cancelled = true
    }
  }, [itemId, ready])

  return { figures }
}
