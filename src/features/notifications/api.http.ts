import { http } from '@/lib/http'
import type { Notification, NotificationsApi } from './types'

/**
 * Real adapter. Endpoints (prefixed by VITE_API_URL, e.g. /api/v1):
 *   GET   /notifications                    -> NotificationPageResponse
 *   PATCH /notifications/{id}/read          -> 204
 *   POST  /notifications/read-all           -> { updated }
 */

type NotificationResponse = {
  uuid: string
  kind: Notification['kind']
  params: Record<string, string | number | null> | null
  entity: Notification['entity']
  entity_id: string | null
  read_at: string | null
  created_at: string
}

type PageResponse = { items: NotificationResponse[]; unread: number }

function toNotification(n: NotificationResponse): Notification {
  return {
    id: n.uuid,
    kind: n.kind,
    // Never null past this boundary: every renderer would need the same guard.
    params: n.params ?? {},
    entity: n.entity,
    entityId: n.entity_id,
    readAt: n.read_at,
    createdAt: n.created_at,
  }
}

export const httpNotificationsApi: NotificationsApi = {
  async page() {
    const data = await http<PageResponse>('/notifications?limit=20&offset=0')
    return { items: data.items.map(toNotification), unread: data.unread }
  },

  async markRead(id) {
    await http<void>(`/notifications/${id}/read`, { method: 'PATCH' })
  },

  async markAllRead() {
    await http<{ updated: number }>('/notifications/read-all', { method: 'POST' })
  },
}
