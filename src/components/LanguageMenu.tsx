import { useId, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CheckIcon, LanguagesIcon } from '@/components/ui/Icon'
import { IconButton } from '@/components/ui/IconButton'
import { Popover } from '@/components/ui/Popover'
import { LANGUAGE_NAMES, LANGUAGES, type Language } from '@/i18n'

/**
 * The interface language.
 *
 * Each language is offered in its own words — Português, not "Portuguese" —
 * because someone looking for their language looks for the word they use for
 * it. Translating the list into the language they cannot read is the one place
 * where translating is the wrong move.
 *
 * Only the interface changes. Material the AI already wrote keeps the language
 * it was written in: that is a document, chosen per plan and stored with it,
 * and rewriting it to follow a menu would be translating a teacher's material
 * without being asked.
 */
export function LanguageMenu({ className = '' }: { className?: string }) {
  const { i18n, t } = useTranslation()
  const [open, setOpen] = useState(false)
  const id = useId()

  const current = (
    LANGUAGES.includes(i18n.resolvedLanguage as Language) ? i18n.resolvedLanguage : 'en'
  ) as Language

  return (
    <div className={`relative ${className}`}>
      <IconButton
        id={id}
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="dialog"
        aria-expanded={open}
        label={t('language.change')}
      >
        <LanguagesIcon className="size-5" />
      </IconButton>

      <Popover
        open={open}
        onClose={() => setOpen(false)}
        labelledBy={id}
        className="w-48"
      >
        <div className="px-4 py-3">
          <p className="text-sm font-semibold text-neutral-800">{t('language.label')}</p>
        </div>
        <div className="border-t border-neutral-100 p-1.5">
          {LANGUAGES.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => {
                void i18n.changeLanguage(code)
                setOpen(false)
              }}
              aria-current={code === current}
              className={`flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-sm transition hover:bg-neutral-100 ${
                code === current
                  ? 'text-brand-600 font-semibold'
                  : 'text-neutral-700'
              }`}
            >
              {LANGUAGE_NAMES[code]}
              {code === current && <CheckIcon className="size-4 shrink-0" />}
            </button>
          ))}
        </div>
      </Popover>
    </div>
  )
}
