import { useTranslation } from 'react-i18next'
/**
 * The wait while the session is being restored, before the app knows whether
 * to show the app or the sign-in page.
 *
 * It used to sit on `bg-slate-50`, a blue-grey that belonged to no token in
 * this theme: booting flashed one colour, then repainted the whole window in
 * the canvas tint. The background here is the canvas itself, so the only thing
 * that changes when the session resolves is the content.
 */
export function LoadingScreen() {
  const { t } = useTranslation()
  return (
    <div className="bg-canvas flex min-h-screen items-center justify-center">
      <div
        role="status"
        aria-label={t('common.loading')}
        className="border-brand-200 border-t-brand-500 size-8 animate-spin rounded-full border-2"
      />
    </div>
  )
}
