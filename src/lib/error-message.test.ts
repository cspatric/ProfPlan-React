import i18next from 'i18next'
import { initReactI18next } from 'react-i18next'
import { beforeAll, describe, expect, it } from 'vitest'
import { HttpError } from './http'
import { errorMessage } from './error-message'

/**
 * Whatever went wrong, a person has to read something. The failure this
 * guards is the one where a thrown object reaches the screen as
 * "[object Object]", which tells nobody anything.
 */
describe('turning a failure into a sentence', () => {
  it('uses what the backend said', () => {
    expect(errorMessage(new HttpError(409, 'Email already registered'))).toBe(
      'Email already registered',
    )
  })

  it('has something to say about a plain Error', () => {
    expect(errorMessage(new Error('boom'))).toBe('boom')
  })

  it('never renders an object as itself', () => {
    for (const thrown of [{}, null, undefined, 42, ['a']]) {
      const message = errorMessage(thrown)
      expect(message).toBeTruthy()
      expect(message).not.toContain('[object')
    }
  })
})

/**
 * The translated path. The backend sends English plus a stable code; the code
 * is what a person actually reads, in their own language, and the English is
 * what they read when this build has no translation for that code yet.
 */
describe('translating a backend failure', () => {
  beforeAll(async () => {
    await i18next.use(initReactI18next).init({
      lng: 'pt',
      resources: {
        pt: { translation: { errors: { subject_not_found: 'Essa disciplina não existe mais.' } } },
      },
    })
  })

  it('shows the code in the reader language, not the backend sentence', () => {
    const failure = new HttpError(404, 'Subject not found', 'subject_not_found')

    expect(errorMessage(failure)).toBe('Essa disciplina não existe mais.')
  })

  it('falls back to the backend sentence for a code it does not know', () => {
    // What happens on the day the backend grows an error this build predates.
    const failure = new HttpError(409, 'Something specific happened', 'brand_new_thing')

    expect(errorMessage(failure)).toBe('Something specific happened')
  })

  it('keeps FastAPI validation messages, which name the field', () => {
    const failure = new HttpError(422, 'email: not a valid address')

    expect(errorMessage(failure)).toBe('email: not a valid address')
  })
})
