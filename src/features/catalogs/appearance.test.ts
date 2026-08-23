import { describe, expect, it } from 'vitest'
import { appearanceOf } from './appearance'
import type { SubjectColor } from './types'

const YELLOW: SubjectColor = { id: 'c1', hex: '#FDFD96', name: 'Yellow' }

/**
 * Three states, and the one that used to be missing. Every card that resolved
 * a colour with `find(...) ?? fallback` flashed the fallback first, because a
 * catalogue in flight is indistinguishable from a subject with no colour if you
 * only look at the result of the lookup.
 */
describe('resolving a subject colour', () => {
  it('resolves a colour that is in the catalogue', () => {
    expect(appearanceOf('c1', [YELLOW])).toEqual({ state: 'resolved', hex: '#FDFD96' })
  })

  it('is pending while the catalogue is empty and a colour was chosen', () => {
    expect(appearanceOf('c1', [])).toEqual({ state: 'pending' })
  })

  it('is none for a subject that chose no colour, even with no catalogue', () => {
    // Nothing to wait for, so the fallback is the answer and not a placeholder.
    expect(appearanceOf(null, [])).toEqual({ state: 'none' })
    expect(appearanceOf(undefined, [])).toEqual({ state: 'none' })
  })

  it('is none once the catalogue is there but the colour is gone', () => {
    // A deleted colour must not leave a card waiting for ever.
    expect(appearanceOf('deleted', [YELLOW])).toEqual({ state: 'none' })
  })
})
