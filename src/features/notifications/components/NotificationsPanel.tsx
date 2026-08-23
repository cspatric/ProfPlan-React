import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import type { Notification } from '../types'

/**
 * Relative time, in the reader's language.
 *
 * `Intl.RelativeTimeFormat` already knows every phrasing this needs — "5 minutes
 * ago", "há 5 minutos", "hace 5 minutos" — so there is nothing to translate and
 * no fourth set of strings to keep in step with the locale files.
 */
function useAgo() {
  const { i18n } = useTranslation()
  const formatter = new Intl.RelativeTimeFormat(i18n.resolvedLanguage ?? 'en', {
    numeric: 'auto',
  })
  return (iso: string) => {
    const seconds = (Date.parse(iso) - Date.now()) / 1000
    const units: [Intl.RelativeTimeFormatUnit, number][] = [
      ['day', 86_400],
      ['hour', 3_600],
      ['minute', 60],
    ]
    for (const [unit, size] of units) {
      if (Math.abs(seconds) >= size) {
        return formatter.format(Math.round(seconds / size), unit)
      }
    }
    return formatter.format(Math.round(seconds), 'second')
  }
}

/**
 * Where a notification takes you, or null when it takes you nowhere.
 *
 * A plan's page is nested under its subject, so the link needs both ids — which
 * is why the backend puts `subject_id` in the params rather than only the name.
 * A document has no page of its own and links to the subject holding it.
 *
 * Either id can be missing: the thing the alert was about may have been
 * deleted, and a link to nothing is worse than no link at all.
 */
function targetOf(notification: Notification): string | null {
  const subjectId = notification.params.subject_id
  if (typeof subjectId !== 'string') return null
  if (notification.entity === 'plan' && notification.entityId) {
    return `/subjects/${subjectId}/plans/${notification.entityId}`
  }
  if (notification.entity === 'document') return `/subjects/${subjectId}`
  return null
}

export function NotificationsPanel({
  items,
  unread,
  loaded,
  onRead,
  onReadAll,
  onNavigate,
}: {
  items: Notification[]
  unread: number
  loaded: boolean
  onRead: (id: string) => void
  onReadAll: () => void
  onNavigate: () => void
}) {
  const { t } = useTranslation()
  const ago = useAgo()

  return (
    <>
      <div className="flex items-center justify-between gap-2 px-4 py-3">
        <p className="text-sm font-semibold text-neutral-800">
          {t('notifications.title')}
        </p>
        {unread > 0 && (
          <button
            type="button"
            onClick={onReadAll}
            className="text-brand-600 hover:text-brand-700 text-xs font-medium hover:underline"
          >
            {t('notifications.markAllRead')}
          </button>
        )}
      </div>

      {items.length === 0 ? (
        // Honest empty state, and only once the request has come back: saying
        // "you are up to date" before knowing would be a guess.
        <div className="border-t border-neutral-100 px-4 py-6 text-center">
          <p className="text-sm text-neutral-500">
            {loaded ? t('notifications.empty') : ''}
          </p>
          <p className="mt-1 text-xs text-neutral-400">
            {loaded ? t('notifications.emptyHint') : ''}
          </p>
        </div>
      ) : (
        <ul className="max-h-80 divide-y divide-neutral-100 overflow-y-auto border-t border-neutral-100">
          {items.map((notification) => {
            const target = targetOf(notification)
            // The text is built here, from the kind and its params. A kind this
            // build has no message for still says something.
            const message = t(
              [`notifications.${notification.kind}`, 'notifications.unknown'],
              notification.params,
            )
            const body = (
              <>
                <p
                  className={`text-sm ${
                    notification.readAt === null
                      ? 'font-medium text-neutral-800'
                      : 'text-neutral-600'
                  }`}
                >
                  {message}
                </p>
                <p className="mt-0.5 text-xs text-neutral-400">
                  {ago(notification.createdAt)}
                </p>
              </>
            )

            return (
              <li key={notification.id} className="relative">
                {/* The unread mark is a dot, not a background wash: a coloured
                    row on a white panel competes with the brand accent that
                    already means "here". */}
                {notification.readAt === null && (
                  <span
                    aria-hidden
                    className="bg-brand-500 absolute top-4 left-1.5 size-1.5 rounded-full"
                  />
                )}
                {target ? (
                  <Link
                    to={target}
                    onClick={() => {
                      onRead(notification.id)
                      onNavigate()
                    }}
                    className="block px-4 py-3 pl-5 transition hover:bg-neutral-50"
                  >
                    {body}
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => onRead(notification.id)}
                    className="block w-full px-4 py-3 pl-5 text-left transition hover:bg-neutral-50"
                  >
                    {body}
                  </button>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
