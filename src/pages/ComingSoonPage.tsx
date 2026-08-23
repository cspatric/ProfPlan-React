import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

/**
 * Reusable placeholder for screens not yet implemented.
 * Keeps nav links from falling through to the 404 while the feature doesn't exist yet.
 */
export function ComingSoonPage({ title }: { title: string }) {
  const { t } = useTranslation()
  return (
    <section className="flex flex-col items-start gap-2">
      <h1 className="text-2xl font-bold tracking-tight text-neutral-900">{title}</h1>
      <p className="text-sm text-neutral-500">{t('common.comingSoon')}</p>

      <Link to="/subjects" className="mt-2 text-sm font-medium text-brand-600 hover:underline">
        {t('subjects.backToSubjects')}
      </Link>
    </section>
  )
}
