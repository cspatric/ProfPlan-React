import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'

type ModalProps = {
  open: boolean
  title: string
  /** Omitted while a task is running: there is nothing safe to close into. */
  onClose?: () => void
  children: ReactNode
}

/**
 * A dialog built on the native `<dialog>` element, which gives focus trapping,
 * the top layer and Escape handling for free instead of reimplementing them.
 *
 * `showModal()` cannot be set declaratively, hence the effect: React owns
 * `open`, and the element is told to match it.
 */
export function Modal({ open, title, onClose, children }: ModalProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return

    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return

    // Escape closes a <dialog> natively. When there is no onClose the dialog
    // is not dismissable (a request is in flight), so the event is cancelled.
    const onCancel = (event: Event) => {
      event.preventDefault()
      onClose?.()
    }
    dialog.addEventListener('cancel', onCancel)
    return () => dialog.removeEventListener('cancel', onCancel)
  }, [onClose])

  return (
    <dialog
      ref={ref}
      aria-labelledby="modal-title"
      className="rounded-card m-auto w-[min(28rem,92vw)] p-0 ring-1 ring-neutral-200 backdrop:bg-neutral-900/40"
    >
      <div className="flex flex-col gap-3 p-6">
        <h2 id="modal-title" className="text-base font-bold text-neutral-800">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  )
}
