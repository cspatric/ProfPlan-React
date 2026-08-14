import { describe, expect, it } from 'vitest'
import { formatRemaining, progressRatio, remainingSeconds } from './ingestion-estimate'
import type { Sample } from './ingestion-estimate'
import type { Document } from './types'

function doc(overrides: Partial<Document> = {}): Document {
  return {
    id: 'd1',
    subjectId: 's1',
    title: 'Handbook',
    status: 'processing',
    filename: 'handbook.pdf',
    error: null,
    chunksTotal: 100,
    chunksDone: 20,
    startedAt: new Date(Date.now() - 60_000).toISOString(),
    ...overrides,
  }
}

/** Readings `seconds` apart, at a steady `perSecond` chunks. */
function samples(points: [done: number, secondsAgo: number][]): Sample[] {
  return points.map(([done, secondsAgo]) => ({
    done,
    at: Date.now() - secondsAgo * 1000,
  }))
}

describe('remainingSeconds', () => {
  it('says nothing before the size of the job is known', () => {
    expect(remainingSeconds(doc({ chunksTotal: null, chunksDone: null }), [])).toBeNull()
  })

  it('measures the rate over the readings it has', () => {
    // 20 chunks in 10 seconds is 2/s, and 60 are left: 30 seconds.
    const estimate = remainingSeconds(doc({ chunksDone: 40 }), samples([[20, 10], [40, 0]]))

    expect(estimate).toBe(30)
  })

  it('follows the recent rate rather than the whole run', () => {
    // Started an hour ago and crawled, then sped up: the lifetime average
    // would still be reporting the crawl. This is the case that reported
    // "about 34 minutes left" for work with two minutes to go.
    const slowStart = doc({
      chunksDone: 90,
      startedAt: new Date(Date.now() - 3_600_000).toISOString(),
    })

    const estimate = remainingSeconds(slowStart, samples([[80, 10], [90, 0]]))

    expect(estimate).toBe(10) // 10 chunks left at 1/s
  })

  it('falls back to the whole run until a second reading exists', () => {
    // One point is not a rate, so it uses the only thing it has: 20 chunks in
    // the 60 seconds since the run started, 80 left, 240 seconds.
    expect(remainingSeconds(doc(), samples([[20, 0]]))).toBe(240)
    expect(remainingSeconds(doc(), [])).toBe(240)
  })

  it('is zero once every chunk is done', () => {
    expect(remainingSeconds(doc({ chunksDone: 100 }), [])).toBe(0)
  })

  it('survives readings that did not move', () => {
    // A stalled job must not divide by zero and must not claim to be finished.
    expect(remainingSeconds(doc(), samples([[20, 10], [20, 0]]))).toBe(240)
  })
})

describe('formatRemaining', () => {
  it.each([
    [10, 'less than a minute'],
    [44, 'less than a minute'],
    [90, 'about 2 min'],
    [600, 'about 10 min'],
    [3600, 'about 1 h'],
    [5400, 'about 1 h 30 min'],
  ])('%i seconds reads as %s', (seconds, expected) => {
    expect(formatRemaining(seconds)).toBe(expected)
  })
})

describe('progressRatio', () => {
  it('is null before the total is known', () => {
    expect(progressRatio(doc({ chunksTotal: null }))).toBeNull()
  })

  it('never exceeds one', () => {
    expect(progressRatio(doc({ chunksDone: 120 }))).toBe(1)
  })

  it('treats a missing count as nothing done', () => {
    expect(progressRatio(doc({ chunksDone: null }))).toBe(0)
  })
})
