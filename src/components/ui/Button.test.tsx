import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Button } from './Button'

/**
 * Small component, three properties worth pinning: it cannot be pressed twice
 * while it is working, it says so to a screen reader, and a disabled one
 * really is disabled rather than merely faded.
 */
describe('Button', () => {
  it('cannot be pressed while it is working', async () => {
    const onClick = vi.fn()
    render(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    )

    await userEvent.click(screen.getByRole('button'))

    expect(onClick).not.toHaveBeenCalled()
    // The label changes too: a button that looks the same while it works is a
    // button people press again.
    expect(screen.getByRole('button')).toHaveTextContent(/please wait/i)
  })

  it('tells assistive technology that it is busy', () => {
    render(<Button loading>Save</Button>)

    expect(screen.getByRole('button')).toHaveAttribute('aria-busy', 'true')
  })

  it('a disabled button does not fire', async () => {
    const onClick = vi.fn()
    render(
      <Button disabled onClick={onClick}>
        Save
      </Button>,
    )

    await userEvent.click(screen.getByRole('button'))

    expect(onClick).not.toHaveBeenCalled()
  })

  it('passes the click through when it is idle', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Save</Button>)

    await userEvent.click(screen.getByRole('button'))

    expect(onClick).toHaveBeenCalledOnce()
  })
})
