/**
 * Picking readable text for a colour chosen at runtime.
 *
 * The subject colours come from a seeded catalogue the app does not control,
 * and it is a pastel palette: #FDFD96, #CBFFA9, #A0E7E5. White on any of those
 * measures under 1.6:1, where 4.5:1 is the floor for body text — so a card
 * cannot hardcode its text colour and still be readable on every subject. It
 * has to be decided per colour, which is what this does.
 */

/** The app's dark ink, the same value the icon tiles already used. */
export const INK = '#1f2937'

/** Parses "#RGB" or "#RRGGBB" into 0-255 channels, or null when it is neither. */
function channels(hex: string): [number, number, number] | null {
  const value = hex.trim().replace(/^#/, '')
  const full =
    value.length === 3
      ? value
          .split('')
          .map((c) => c + c)
          .join('')
      : value
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ]
}

/** WCAG relative luminance. */
function luminance([r, g, b]: [number, number, number]): number {
  const linear = [r, g, b].map((channel) => {
    const c = channel / 255
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]
}

/** WCAG contrast ratio between two luminances, lighter first or not. */
function ratio(a: number, b: number): number {
  const [hi, lo] = a > b ? [a, b] : [b, a]
  return (hi + 0.05) / (lo + 0.05)
}

export type Ink = {
  /** Headings and anything that must be read. */
  strong: string
  /** Secondary lines: the same ink, dropped in opacity, never a grey of its own. */
  muted: string
  /** True when the chosen ink is the light one, for callers that need to know. */
  onDark: boolean
}

const LIGHT: Ink = { strong: '#ffffff', muted: 'rgba(255,255,255,0.82)', onDark: true }
const DARK: Ink = { strong: INK, muted: 'rgba(31,41,55,0.72)', onDark: false }

/**
 * The more readable of white and the app's ink, for text sitting on `hex`.
 *
 * Whichever of the two measures the higher contrast wins, rather than a
 * lightness threshold: a threshold gets the yellows and the mid teals wrong,
 * because luminance is weighted per channel and those two carry most of theirs
 * in the green term. An unparseable colour falls back to the dark ink, which
 * is the safe direction — the surfaces this lands on are pale.
 */
export function inkOn(hex: string | null | undefined): Ink {
  if (!hex) return LIGHT
  const parsed = channels(hex)
  if (!parsed) return DARK

  const background = luminance(parsed)
  const againstWhite = ratio(background, 1)
  const againstInk = ratio(background, luminance(channels(INK) as [number, number, number]))
  return againstWhite >= againstInk ? LIGHT : DARK
}
