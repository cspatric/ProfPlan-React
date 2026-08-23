import { useCallback, useEffect, useState } from 'react'
import { notificationsApi } from './api'
import type { Notification } from './types'

/** How often the badge re-checks. */
const POLL_MS = 60_000

/**
 * The notification list and the unread count.
 *
 * Polled, not pushed. The events it reports are finished background work — a
 * plan written, a document indexed — and they land minutes after the request
 * that started them returned, so there is nothing to piggyback on. A websocket
 * would be the right answer for a chat; for "tell me within a minute that the
 * thing I asked for is ready" it is a second protocol, a second failure mode
 * and a second thing to scale, bought with no perceptible difference.
 *
 * A minute is chosen against what the person is waiting for: plan generation
 * takes minutes, so a minute of latency on the badge is inside the noise. The
 * page they are actually watching has its own faster polling.
 */
export function useNotifications() {
  const [items, setItems] = useState<Notification[]>([])
  const [unread, setUnread] = useState(0)
  const [loaded, setLoaded] = useState(false)

  const refresh = useCallback(async () => {
    try {
      const page = await notificationsApi.page()
      setItems(page.items)
      setUnread(page.unread)
      setLoaded(true)
    } catch {
      // A failed poll leaves the last good answer on screen. An error here is
      // not worth a message: the person did not ask for this, it asked itself.
    }
  }, [])

  useEffect(() => {
    void refresh()
    const timer = setInterval(() => void refresh(), POLL_MS)
    return () => clearInterval(timer)
  }, [refresh])

  /** Mark one read, moving the badge before the request comes back. */
  const markRead = useCallback(async (id: string) => {
    setItems((current) =>
      current.map((n) =>
        n.id === id && n.readAt === null
          ? { ...n, readAt: new Date().toISOString() }
          : n,
      ),
    )
    setUnread((current) => Math.max(0, current - 1))
    try {
      await notificationsApi.markRead(id)
    } catch {
      // Optimistic, and deliberately not rolled back: the next poll is the
      // source of truth, and a badge that flickers back up a second later
      // reads as a bug rather than as a failed write.
    }
  }, [])

  /** Clear the badge, which is what opening and reading the panel means. */
  const markAllRead = useCallback(async () => {
    const now = new Date().toISOString()
    setItems((current) => current.map((n) => ({ ...n, readAt: n.readAt ?? now })))
    setUnread(0)
    try {
      await notificationsApi.markAllRead()
    } catch {
      // Same reasoning as above.
    }
  }, [])

  return { items, unread, loaded, refresh, markRead, markAllRead }
}
