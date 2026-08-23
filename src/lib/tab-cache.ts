/**
 * Values kept for the life of the tab, so that a screen you come back to
 * paints what it had last time instead of blanking to a skeleton.
 *
 * Every list screen fetches on mount, and mounting happens on every
 * navigation, so moving between two screens made both of them empty and refill
 * — which reads as the page flashing even though nothing failed. The fix is
 * stale-while-revalidate: paint the last good answer immediately, ask the
 * server anyway, and correct it a moment later if it changed.
 *
 * This is a cache, not shared state. Nothing re-renders when it is written, and
 * nothing is allowed to read it as the truth: the request always goes out.
 *
 * IT MUST BE EMPTIED WHEN THE SESSION ENDS. Everything in here is one
 * account's data, and the next person to sign in on this tab would otherwise
 * see the previous one's subjects for as long as their own request took to
 * arrive. AuthProvider calls clearTabCache on sign-out and on account
 * deletion; anything else that ends a session has to do the same.
 */

const store = new Map<string, unknown>()

export type TabCache<T> = {
  /** The last stored value, or undefined if nothing has been stored yet. */
  get: () => T | undefined
  set: (value: T) => void
}

export function tabCache<T>(key: string): TabCache<T> {
  return {
    // `has` rather than a truthiness check, so a legitimately empty answer
    // (no subjects yet) counts as cached and does not re-show a skeleton
    // forever.
    get: () => (store.has(key) ? (store.get(key) as T) : undefined),
    set: (value: T) => {
      store.set(key, value)
    },
  }
}

/** Drops everything. Called when a session ends. */
export function clearTabCache(): void {
  store.clear()
}

/** How many entries are held. For tests, and for nothing else. */
export function tabCacheSize(): number {
  return store.size
}
