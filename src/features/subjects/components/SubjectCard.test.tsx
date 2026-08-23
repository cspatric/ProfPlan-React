import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { SubjectColor } from '@/features/catalogs/types'
import type { Subject } from '../types'
import { SubjectCard } from './SubjectCard'

/**
 * The three states of the header, and the one that was missing.
 *
 * A subject whose colour catalogue has not arrived yet used to be treated as a
 * subject with no colour, so every card painted the brand violet and then
 * repainted in the real colour a frame later. That flash is what these pin.
 */
const YELLOW: SubjectColor = { id: 'c1', hex: '#FDFD96', name: 'Yellow' }

function aSubject(overrides: Partial<Subject> = {}): Subject {
  return {
    id: 's1',
    name: 'Biology',
    description: 'Cells and systems',
    knowledgeArea: 'Science',
    iconId: null,
    colorId: 'c1',
    ...overrides,
  }
}

/** The coloured header is the element carrying the subject name. */
function header() {
  return screen.getByRole('heading', { name: 'Biology' }).parentElement as HTMLElement
}

describe('SubjectCard header colour', () => {
  it('paints the chosen colour once the catalogue is there', () => {
    render(<SubjectCard subject={aSubject()} colors={[YELLOW]} />)

    expect(header()).toHaveStyle({ backgroundColor: '#FDFD96' })
    // A pastel needs dark ink; white on this measures under 1.6:1.
    expect(screen.getByRole('heading', { name: 'Biology' })).not.toHaveStyle({
      color: 'rgb(255, 255, 255)',
    })
  })

  it('shows a placeholder, not the fallback, while the catalogue is in flight', () => {
    // The bug: this used to render bg-brand-500 and then repaint yellow.
    render(<SubjectCard subject={aSubject()} colors={[]} />)

    expect(header().className).toContain('bg-neutral-200')
    expect(header().className).not.toContain('bg-brand-500')
    expect(header().getAttribute('style')).toBeNull()
  })

  it('falls back to the brand colour for a subject that has none', () => {
    // Not pending: there is nothing to wait for, so the fallback is the answer.
    render(<SubjectCard subject={aSubject({ colorId: null })} colors={[]} />)

    expect(header().className).toContain('bg-brand-500')
  })

  it('falls back once the catalogue is there but the colour is gone', () => {
    // A deleted colour must not leave the card waiting forever.
    render(
      <SubjectCard subject={aSubject({ colorId: 'deleted' })} colors={[YELLOW]} />,
    )

    expect(header().className).toContain('bg-brand-500')
  })
})
