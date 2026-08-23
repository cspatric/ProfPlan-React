import i18next from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'
import en from './locales/en.json'
import es from './locales/es.json'
import pt from './locales/pt.json'

/**
 * The interface language.
 *
 * Three, and they are not chosen here: the backend already declares them, in
 * `PlanLanguage` ("the languages the product is offered in"), because the
 * *generated material* has to be written in one of them. This list is that
 * list, and the codes match so the two never have to be mapped.
 *
 * The division of labour with the backend is deliberate. Content the AI writes
 * is data, stored per plan, and it is translated where it is produced — a plan
 * written in Portuguese stays Portuguese for a reader whose interface is in
 * Spanish, because that is a document, not a label. Everything a person reads
 * *around* that content is presentation and is translated here, including the
 * backend's error messages: those arrive as stable codes rather than sentences,
 * for the same reason — a `detail` string is not an API contract, a code is.
 */
export const LANGUAGES = ['en', 'pt', 'es'] as const
export type Language = (typeof LANGUAGES)[number]

/** What each one calls itself. Never translated — a person looking for their
 *  own language looks for the word they use for it, not for our word. */
export const LANGUAGE_NAMES: Record<Language, string> = {
  en: 'English',
  pt: 'Português',
  es: 'Español',
}

export const LANGUAGE_STORAGE_KEY = 'profplan.language'

void i18next
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      pt: { translation: pt },
      es: { translation: es },
    },
    supportedLngs: [...LANGUAGES],
    fallbackLng: 'en',
    // `en-GB` and `pt-BR` are the browser's answer far more often than the bare
    // code. Without this every such visitor falls through to the fallback and
    // the detector looks broken.
    load: 'languageOnly',
    detection: {
      // The stored choice first: someone who picked a language picked it for
      // this app, and the browser's header must not overrule them on reload.
      order: ['localStorage', 'navigator'],
      lookupLocalStorage: LANGUAGE_STORAGE_KEY,
      caches: ['localStorage'],
    },
    interpolation: {
      // React escapes for us. Doing it twice is how an apostrophe in a name
      // becomes `&#39;` on the screen.
      escapeValue: false,
    },
  })

export default i18next
