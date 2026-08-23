/** What a notification reports (backend: NotificationKind). */
export type NotificationKind =
  | 'plan_ready'
  | 'plan_partial'
  | 'plan_failed'
  | 'document_indexed'
  | 'document_failed'

/**
 * One notification.
 *
 * There is no message field, and that is the contract: the backend sends a
 * `kind` and the values it interpolates, and the text is built here in the
 * reader's language — the same arrangement as an API error's `code`. A sentence
 * from the backend would be frozen in whatever language the worker ran with.
 */
export type Notification = {
  id: string
  kind: NotificationKind
  /** The values the message interpolates: a subject name, a count. */
  params: Record<string, string | number | null>
  /** What it is about, for linking. Either may be null. */
  entity: 'plan' | 'document' | null
  entityId: string | null
  /** Null means unread. */
  readAt: string | null
  createdAt: string
}

/** A page of notifications and the unread count, as one answer. */
export type NotificationPage = {
  items: Notification[]
  unread: number
}

/** Contract that any notifications adapter must fulfill. */
export type NotificationsApi = {
  /**
   * The list and the badge together. One call because the bell needs both to
   * draw itself, and a menu that opens on a click cannot wait for two.
   */
  page: () => Promise<NotificationPage>
  markRead: (id: string) => Promise<void>
  markAllRead: () => Promise<void>
}
