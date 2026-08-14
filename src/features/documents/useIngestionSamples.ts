import { useEffect, useRef, useState } from 'react'
import type { Sample } from './ingestion-estimate'
import type { Document } from './types'

/**
 * How many readings the rate is measured over.
 *
 * The list is re-fetched every few seconds, so six readings span roughly the
 * last half minute of work. Long enough that one slow batch does not swing the
 * estimate, short enough that it follows a real change in speed instead of
 * averaging it away.
 */
const WINDOW = 6

/**
 * Keeps the recent progress readings of each document being indexed.
 *
 * The readings have to be collected over time, so they cannot come from the
 * server: each response says only where the work is now. Watching how that
 * number moves is what turns it into a rate, and a rate is what an estimate
 * needs.
 */
export function useIngestionSamples(documents: Document[]) {
  const history = useRef(new Map<string, Sample[]>())
  const [samples, setSamples] = useState<Map<string, Sample[]>>(new Map())

  useEffect(() => {
    const now = Date.now()
    const active = new Set<string>()

    for (const document of documents) {
      if (document.status !== 'processing') continue
      active.add(document.id)

      const done = document.chunksDone ?? 0
      const points = history.current.get(document.id) ?? []
      // Only a change is a reading. Recording the same count again would make
      // the measured rate fall towards zero while nothing was happening.
      if (points[points.length - 1]?.done !== done) {
        points.push({ done, at: now })
      }
      history.current.set(document.id, points.slice(-WINDOW))
    }

    // A document that finished, failed, or went away leaves nothing behind: a
    // stale reading would be used as the start of the window if it is ever
    // indexed again.
    for (const id of history.current.keys()) {
      if (!active.has(id)) history.current.delete(id)
    }

    setSamples(new Map(history.current))
  }, [documents])

  return samples
}
