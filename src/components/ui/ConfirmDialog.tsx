import { useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Button } from '@/components/ui/Button'
import { Modal } from '@/components/ui/Modal'
import { errorMessage } from '@/lib/error-message'

type ConfirmDialogProps = {
  open: boolean
  title: string
  /** What is about to happen, in full. Say what else goes with it. */
  children: ReactNode
  confirmLabel?: string
  onConfirm: () => Promise<void>
  onCancel: () => void
}

/**
 * Asks before something irreversible.
 *
 * The consequences go in the body, spelled out rather than implied: deleting a
 * subject takes its plans, its activities and its uploaded material with it,
 * and a dialog that only says "are you sure?" leaves the person to discover
 * that afterwards.
 *
 * A failure is shown here rather than closing the dialog. Closing on a failed
 * delete would look exactly like a successful one.
 */
export function ConfirmDialog({
  open,
  title,
  children,
  confirmLabel,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const { t } = useTranslation()
  const [working, setWorking] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function confirm() {
    setError(null)
    setWorking(true)
    try {
      await onConfirm()
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setWorking(false)
    }
  }

  return (
    <Modal open={open} title={title} onClose={working ? undefined : onCancel}>
      <div className="flex flex-col gap-4">
        <div className="text-sm text-neutral-600">{children}</div>

        {error && (
          <p role="alert" className="rounded-control bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="ghost" onClick={onCancel} disabled={working}>
            {t('common.cancel')}
          </Button>
          <Button
            type="button"
            onClick={confirm}
            loading={working}
            className="bg-red-600 hover:bg-red-700 focus-visible:outline-red-600"
          >
            {/* Defaulted here rather than in the signature: the default is a
                translated word, and a parameter default is evaluated before the
                hook that could translate it exists. */}
            {confirmLabel ?? t('common.delete')}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
