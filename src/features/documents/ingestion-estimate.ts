import type { Document } from './types'

/** One reading of how far a document had got, and when it was taken. */
export type Sample = { done: number; at: number }

/**
 * How long the indexing still has to run.
 *
 * Nothing is hardcoded, because there is nothing honest to hardcode: the same
 * file takes minutes on a CPU-only machine and seconds on one with a GPU, and
 * a re-upload whose text is already in the embedding cache finishes almost at
 * once. The rate is measured from the run itself.
 *
 * It is measured over the *recent* samples rather than over the whole run.
 * That distinction is not academic: two documents indexing at the same time
 * share one embedding model and take turns, so a document that was starved for
 * a while and then sped up has a lifetime average that describes a past that
 * no longer applies. On a real pair of uploads the lifetime average said "34
 * minutes left" for work that had about two minutes to go.
 *
 * Returns null while there is nothing to measure at all: before the text is
 * chunked, or before the first chunk lands. With one reading it falls back to
 * the rate since the run started, which is the best available until a second
 * one arrives.
 */
export function remainingSeconds(document: Document, samples: Sample[]): number | null {
  const total = document.chunksTotal
  const done = document.chunksDone ?? 0
  if (!total) return null
  if (done >= total) return 0

  const rate = recentRate(samples) ?? lifetimeRate(document)
  if (rate === null || rate <= 0) return null

  return Math.round((total - done) / rate)
}

/** Chunks per second over the samples held, or null with fewer than two. */
function recentRate(samples: Sample[]): number | null {
  if (samples.length < 2) return null

  const first = samples[0]
  const last = samples[samples.length - 1]
  const chunks = last.done - first.done
  const seconds = (last.at - first.at) / 1000
  if (chunks <= 0 || seconds <= 0) return null

  return chunks / seconds
}

/**
 * Chunks per second since the run started.
 *
 * Only used until two samples exist, which is the first few seconds of
 * watching. It is better than nothing there, and wrong enough afterwards that
 * the recent rate replaces it as soon as there is one.
 */
function lifetimeRate(document: Document): number | null {
  const done = document.chunksDone ?? 0
  if (!document.startedAt || done <= 0) return null

  const elapsed = (Date.now() - new Date(document.startedAt).getTime()) / 1000
  return elapsed > 0 ? done / elapsed : null
}

/** "about 6 min", "less than a minute". Rounded, because precision here is a lie. */
export function formatRemaining(seconds: number): string {
  if (seconds < 45) return 'less than a minute'
  const minutes = Math.round(seconds / 60)
  if (minutes < 60) return `about ${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `about ${hours} h ${rest} min` : `about ${hours} h`
}

/** 0 to 1, or null before the size of the job is known. */
export function progressRatio(document: Document): number | null {
  const total = document.chunksTotal
  if (!total) return null
  return Math.min((document.chunksDone ?? 0) / total, 1)
}
