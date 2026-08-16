import { describe, expect, it } from 'vitest'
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
