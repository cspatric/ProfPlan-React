import type { SubjectColor } from './types'

/**
 * A subject's colour has three states, and the bug this exists to prevent is
 * treating the third as the first.
 *
 * The colour is an id on the subject and a hex in a catalogue that loads
 * separately. Until that catalogue arrives, a subject that HAS a colour looks
 * exactly like a subject with none — and every place that resolved it with
 * `colors.find(...) ?? fallback` painted the brand violet and then repainted a
 * frame later. Three tiles on three screens, all flashing, all for the same
 * reason.
 *
 * `pending` is not a loading flag threaded down from a hook on purpose: the
 * evidence is already here. An empty catalogue is one in flight; a catalogue
 * that has arrived and does not contain the id is a colour that was deleted,
 * and for that the fallback is the right answer rather than a placeholder that
 * would never resolve.
 */
export type Appearance =
  /** The catalogue has not arrived. Show a placeholder, not a colour. */
  | { state: 'pending' }
  /** A colour was chosen and is known. */
  | { state: 'resolved'; hex: string }
  /** No colour chosen, or the chosen one no longer exists: use the fallback. */
  | { state: 'none' }

export function appearanceOf(
  colorId: string | null | undefined,
  colors: SubjectColor[],
): Appearance {
  const found = colors.find((color) => color.id === colorId)
  if (found) return { state: 'resolved', hex: found.hex }
  if (colorId && colors.length === 0) return { state: 'pending' }
  return { state: 'none' }
}
