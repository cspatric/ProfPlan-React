import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { ItemFigure } from '@/features/academic-items/types'
import MarkdownRenderer from './MarkdownRenderer'

/**
 * The figure path in the markdown is a storage path, not a URL, and the licence
 * arrives separately. So there are exactly three properties worth pinning: the
 * path is swapped for the real endpoint, the credit is shown, and an image with
 * no figure behind it is dropped rather than requested.
 */
const FIGURE: ItemFigure = {
  id: 'f1',
  path: 'figures/abc/1.png',
  url: '/api/v1/academic-items/i1/figures/f1',
  alt: 'Complete neuron cell diagram',
  caption: 'Complete neuron cell diagram — LadyofHats, Public domain',
  sourceUrl: 'https://commons.wikimedia.org/wiki/File:Neuron.svg',
  licence: 'Public domain',
  width: 800,
  height: 582,
}

describe('MarkdownRenderer figures', () => {
  it('swaps the storage path for the endpoint that serves the bytes', () => {
    render(
      <MarkdownRenderer figures={[FIGURE]}>
        {'Text\n\n![A neuron](figures/abc/1.png)\n\nMore'}
      </MarkdownRenderer>,
    )

    const image = screen.getByRole('img', { name: 'A neuron' })
    expect(image).toHaveAttribute('src', FIGURE.url)
    // The intrinsic size is sent so the text does not jump as bytes arrive.
    expect(image).toHaveAttribute('width', '800')
  })

  it('shows the credit, linked to the page where it can be verified', () => {
    render(
      <MarkdownRenderer figures={[FIGURE]}>
        {'![A neuron](figures/abc/1.png)'}
      </MarkdownRenderer>,
    )

    const credit = screen.getByRole('link', { name: /LadyofHats, Public domain/ })
    expect(credit).toHaveAttribute('href', FIGURE.sourceUrl)
  })

  it('drops an image it has no figure for instead of requesting it', () => {
    // A bare storage path would 404 against this origin, and a picture shown
    // without its credit is a licence not honoured.
    render(
      <MarkdownRenderer figures={[]}>
        {'Body text\n\n![A neuron](figures/abc/1.png)'}
      </MarkdownRenderer>,
    )

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText('Body text')).toBeInTheDocument()
  })

  it('renders a figure with no caption without an empty credit line', () => {
    render(
      <MarkdownRenderer figures={[{ ...FIGURE, caption: null }]}>
        {'![A neuron](figures/abc/1.png)'}
      </MarkdownRenderer>,
    )

    expect(screen.getByRole('img', { name: 'A neuron' })).toBeInTheDocument()
    expect(screen.queryByRole('link')).not.toBeInTheDocument()
  })

  it('falls back to the figure alt when the markdown gives none', () => {
    render(
      <MarkdownRenderer figures={[FIGURE]}>{'![](figures/abc/1.png)'}</MarkdownRenderer>,
    )

    expect(
      screen.getByRole('img', { name: 'Complete neuron cell diagram' }),
    ).toBeInTheDocument()
  })
})
