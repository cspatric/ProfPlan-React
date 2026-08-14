import { TrashIcon } from '@/components/ui/Icon'

type DeleteButtonProps = {
  /** Names the thing, for whoever cannot see the row it sits in. */
  label: string
  onClick: () => void
  className?: string
}

/**
 * The quiet button that starts a deletion.
 *
 * Quiet on purpose: it sits next to things people came to read, not to
 * destroy, so it stays grey until pointed at. It never deletes on its own,
 * only opens the confirmation, so a stray click costs nothing.
 *
 * It stops the click from reaching whatever it is nested in, because these
 * live inside cards that are themselves links.
 */
export function DeleteButton({ label, onClick, className = '' }: DeleteButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        onClick()
      }}
      className={`rounded-control grid size-8 shrink-0 place-items-center text-neutral-400 transition hover:bg-red-50 hover:text-red-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-500 ${className}`}
    >
      <TrashIcon className="size-4" />
    </button>
  )
}
