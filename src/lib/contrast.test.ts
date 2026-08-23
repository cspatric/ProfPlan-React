import { describe, expect, it } from 'vitest'
import { inkOn, INK } from './contrast'

describe('ink on a colour chosen at runtime', () => {
  it('goes dark on the catalogue pastels, which is the whole reason it exists', () => {
    // Every colour the backend seeds is in this range. White on any of them
    // measures under 1.6:1.
    for (const hex of ['#FFD1DC', '#FDFD96', '#CBFFA9', '#A0E7E5', '#AEE2FF', '#D5AAFF']) {
      expect(inkOn(hex).strong, hex).toBe(INK)
    }
  })

  it('goes white on the brand violet, which is the fallback fill', () => {
    expect(inkOn('#7C12EA').strong).toBe('#ffffff')
  })

  it('goes white when there is no colour at all, because the fill is the violet', () => {
    expect(inkOn(null).strong).toBe('#ffffff')
    expect(inkOn(undefined).strong).toBe('#ffffff')
  })

  it('decides by measured contrast, not by lightness', () => {
    // A saturated yellow and a mid teal sit at similar lightness by eye and on
    // opposite sides of readability: the green channel carries most of the
    // luminance weight, so a lightness threshold gets one of the two wrong.
    expect(inkOn('#FFFF00').strong).toBe(INK)
    expect(inkOn('#087A69').strong).toBe('#ffffff')
  })

  it('handles the short form and a missing hash', () => {
    expect(inkOn('#fff').strong).toBe(INK)
    expect(inkOn('000').strong).toBe('#ffffff')
  })

  it('falls back to dark ink on nonsense, the safe direction for pale surfaces', () => {
    expect(inkOn('not a colour').strong).toBe(INK)
    expect(inkOn('#12345').strong).toBe(INK)
  })

  it('reports which way it went, and pairs a muted tone with it', () => {
    expect(inkOn('#7C12EA').onDark).toBe(true)
    expect(inkOn('#FDFD96').onDark).toBe(false)
    expect(inkOn('#FDFD96').muted).toContain('31,41,55')
  })
})
