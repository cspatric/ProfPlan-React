/** The shape and type every control shares, so they line up. */
const controlBase =
  'w-full rounded-control px-3.5 py-2.5 text-sm text-neutral-800 outline-none transition placeholder:text-neutral-400 focus:ring-2'

/**
 * The two states are separate strings on purpose.
 *
 * Putting `bg-surface-muted` and `bg-red-50` in the same class attribute does
 * not make the second one win: which colour applies is decided by the order
 * the rules appear in the stylesheet, not the order they are written here. So
 * a field in error must never carry the normal background at all.
 */
/**
 * The trailing mark on a control that opens something: the select's chevron,
 * the date field's calendar.
 *
 * Both sit in the same rounded square so the two controls read as the same
 * kind of thing, and the square is tinted rather than white so it stays
 * visible when focus turns the field itself white.
 */
export const controlAdornment =
  'grid size-7 shrink-0 place-items-center rounded-lg bg-neutral-200/70 text-neutral-500 transition'

export function controlClass(error?: string) {
  return error
    ? `${controlBase} bg-red-50 focus:ring-red-200`
    : `${controlBase} bg-surface-muted focus:bg-surface focus:ring-brand-200`
}
