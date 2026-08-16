import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Alert } from './Alert'

describe('Alert', () => {
  it('announces itself, wherever it is used', () => {
    // The reason this lives in the component and not at the call sites: it was
    // forgotten in three of the thirteen places this replaced.
    render(<Alert>Something went wrong</Alert>)

    expect(screen.getByRole('alert')).toHaveTextContent('Something went wrong')
  })

  it('has one radius, and it is the design\'s', () => {
    render(<Alert>x</Alert>)

    expect(screen.getByRole('alert').className).toContain('rounded-control')
  })

  it('a warning is not an error', () => {
    render(<Alert tone="warning">Careful</Alert>)

    const alert = screen.getByRole('alert')
    expect(alert.className).toContain('amber')
    expect(alert.className).not.toContain('red')
  })
})
