import { describe, expect, it } from 'vitest'
import { normalizeLatex } from './latex'

describe('LaTeX delimiters', () => {
  it('turns the inline pair into the one remark-math reads', () => {
    expect(normalizeLatex(String.raw`Resolver: \(3x = 12\)`)).toBe('Resolver: $3x = 12$')
  })

  it('turns the display pair into the block form', () => {
    expect(normalizeLatex(String.raw`\[x = \frac{-b}{2a}\]`)).toBe(
      '$$x = \\frac{-b}{2a}$$',
    )
  })

  it('handles several on one line, which is what an exercise list is', () => {
    expect(normalizeLatex(String.raw`\(a = 1\) e \(b = 2\)`)).toBe('$a = 1$ e $b = 2$')
  })

  it('spans lines, because a displayed equation usually does', () => {
    expect(normalizeLatex('\\[\n  x = 1\n\\]')).toBe('$$x = 1$$')
  })

  it('leaves markdown that has no maths in it exactly as it was', () => {
    const text = '# Aula\n\nUm parágrafo com (parênteses) e [colchetes].'

    expect(normalizeLatex(text)).toBe(text)
  })

  it('does not touch dollar maths that is already correct', () => {
    expect(normalizeLatex('$x^2$ e $$y$$')).toBe('$x^2$ e $$y$$')
  })
})
