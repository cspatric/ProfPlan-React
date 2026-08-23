import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 px-4 text-center">
      <p className="text-sm font-medium text-brand-600">404</p>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">
        {t('common.pageNotFound')}
      </h1>
      <Link to="/" className="mt-2 text-sm font-medium text-brand-600 hover:underline">
        {t('common.backToHome')}
      </Link>
    </div>
  )
}
