import type { Notification, NotificationsApi } from './types'

const delay = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms))

/**
 * Two seeded notifications, one of each shape the panel has to draw: an unread
 * one that links somewhere, and a failure. Enough for the badge, the read
 * transition and the empty state to all be reachable without a backend.
 */
const SEED: Notification[] = [
  {
    id: 'n1',
    kind: 'plan_ready',
    // `subject_id` as well as the name, matching the real payload: a plan's
    // page is nested under its subject, so the link needs both ids.
    params: { subject_name: 'Mathematics', subject_id: '1' },
    entity: 'plan',
    entityId: 'p1',
    readAt: null,
    createdAt: new Date(Date.now() - 5 * 60_000).toISOString(),
  },
  {
    id: 'n2',
    kind: 'document_indexed',
    params: {
      document_title: 'Syllabus 2026',
      subject_name: 'Mathematics',
      subject_id: '1',
    },
    entity: 'document',
    entityId: 'd1',
    readAt: null,
    createdAt: new Date(Date.now() - 3 * 3_600_000).toISOString(),
  },
]

let state = SEED.map((n) => ({ ...n }))

export const mockNotificationsApi: NotificationsApi = {
  async page() {
    await delay()
    return {
      items: state,
      unread: state.filter((n) => n.readAt === null).length,
    }
  },

  async markRead(id) {
    await delay(80)
    state = state.map((n) =>
      n.id === id && n.readAt === null ? { ...n, readAt: new Date().toISOString() } : n,
    )
  },

  async markAllRead() {
    await delay(80)
    const now = new Date().toISOString()
    state = state.map((n) => (n.readAt === null ? { ...n, readAt: now } : n))
  },
}
