import { beforeEach, describe, expect, it } from 'vitest'
import { clearTabCache, tabCache, tabCacheSize } from './tab-cache'

describe('the tab cache', () => {
  beforeEach(clearTabCache)

  it('gives back nothing before anything is stored', () => {
    expect(tabCache<string>('a').get()).toBeUndefined()
  })

  it('gives back what was stored, through a separate handle on the same key', () => {
    tabCache<number[]>('plans').set([1, 2, 3])
    // The point of the key: two components reach the same entry without
    // passing anything to each other.
    expect(tabCache<number[]>('plans').get()).toEqual([1, 2, 3])
  })

  it('keeps keys apart', () => {
    tabCache<string>('a').set('one')
    tabCache<string>('b').set('two')
    expect(tabCache<string>('a').get()).toBe('one')
    expect(tabCache<string>('b').get()).toBe('two')
  })

  it('treats an empty list as a real answer, not as a miss', () => {
    // Otherwise an account with no subjects yet would show a skeleton on every
    // single visit, because "nothing" would keep reading as "not loaded".
    tabCache<string[]>('subjects').set([])
    expect(tabCache<string[]>('subjects').get()).toEqual([])
    expect(tabCache<string[]>('subjects').get()).not.toBeUndefined()
  })

  it('empties completely when the session ends', () => {
    tabCache<string>('a').set('one')
    tabCache<string>('b').set('two')
    expect(tabCacheSize()).toBe(2)

    clearTabCache()

    // This is the one that matters: the next account on this tab must not read
    // the previous account's data while its own request is in flight.
    expect(tabCacheSize()).toBe(0)
    expect(tabCache<string>('a').get()).toBeUndefined()
  })
})
