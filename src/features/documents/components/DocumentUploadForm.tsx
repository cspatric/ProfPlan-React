import { useId, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useViolationText } from '@/lib/useViolationText'
import { LIMITS, all, maxLength, required } from '@/lib/validation'
import type { Violation } from '@/lib/validation'
import { ACCEPTED_EXTENSIONS, MAX_SIZE_MB } from '../types'

/**
 * The same two checks the backend makes on the way in (extension and size),
 * made here so a 40 MB file is refused before it is uploaded rather than
 * after.
 */
function validateFile(file: File): string | null {
  const extension = `.${file.name.split('.').pop()?.toLowerCase()}`
  if (!ACCEPTED_EXTENSIONS.includes(extension)) {
    return `Unsupported format. Use: ${ACCEPTED_EXTENSIONS.join(', ')}`
  }
  if (file.size > MAX_SIZE_MB * 1024 * 1024) {
    return `File larger than ${MAX_SIZE_MB} MB`
  }
  return null
}

const validateTitle = all(
  required('fields.title'),
  maxLength(LIMITS.documentTitle.max, 'fields.title'),
)

export function DocumentUploadForm({
  uploading,
  onUpload,
}: {
  uploading: boolean
  // The result is the caller's business, not the form's: the subject page
  // ignores it, the plan page selects the document it gets back.
  onUpload: (payload: { title: string; file: File }) => Promise<unknown>
}) {
  // Unique per instance: the label points at the input by id, and a fixed
  // one would make a second form on the same page steal the first's clicks.
  const fileId = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const titleRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [title, setTitle] = useState('')
  // The violation, not the sentence: this form keeps its own field state (it
  // is not a <form>, see below) but it must not phrase a message of its own —
  // that seam lives in one place, `useViolationText`.
  const [titleViolation, setTitleViolation] = useState<Violation | null>(null)
  const { t } = useTranslation()
  const say = useViolationText()
  const titleError = titleViolation ? say(titleViolation) : undefined
  const [error, setError] = useState<string | null>(null)

  function handleSelectFile(selected: File | null) {
    setError(null)
    if (!selected) {
      setFile(null)
      return
    }

    const problem = validateFile(selected)
    if (problem) {
      setError(problem)
      setFile(null)
      if (inputRef.current) inputRef.current.value = ''
      return
    }

    setFile(selected)
    // Pre-fill the title with the file name, without the extension.
    if (!title) setTitle(selected.name.replace(/\.[^.]+$/, ''))
  }

  function changeTitle(value: string) {
    setTitle(value)
    // Same rule as everywhere else: only re-check what is already complaining.
    if (titleViolation) setTitleViolation(validateTitle(value))
  }

  async function handleSubmit() {
    if (!file) {
      setError('Choose a file first')
      return
    }

    const problem = validateTitle(title)
    if (problem) {
      setTitleViolation(problem)
      titleRef.current?.focus()
      return
    }

    try {
      await onUpload({ title: title.trim(), file })
      setFile(null)
      setTitle('')
      setTitleViolation(null)
      if (inputRef.current) inputRef.current.value = ''
    } catch {
      // error message is already exposed by the hook (via the page's error prop)
    }
  }

  return (
    /*
      Deliberately not a <form>.

      It is rendered inside the plan form, and a form nested in a form is
      invalid HTML: the upload button ends up submitting the wrong one, which
      is exactly how the upload silently did nothing there. A div with an
      ordinary button belongs anywhere, so this component has one owner less
      to worry about. Enter in the title still uploads, handled below.

      It also carries no card of its own: whatever hosts it provides the
      surface.
    */
    <div className="flex flex-col gap-3">
      <label
        htmlFor={fileId}
        className="rounded-card hover:border-brand-400 hover:bg-brand-50/40 flex cursor-pointer flex-col items-center justify-center gap-1 border-2 border-dashed border-neutral-300 px-4 py-8 text-center transition"
      >
        <span className="text-sm font-medium text-neutral-700">
          {file ? file.name : 'Click to choose a file'}
        </span>
        <span className="text-xs text-neutral-400">
          {ACCEPTED_EXTENSIONS.join(', ')} · up to {MAX_SIZE_MB} MB
        </span>
      </label>
      <input
        ref={inputRef}
        id={fileId}
        type="file"
        data-file-input
        accept={ACCEPTED_EXTENSIONS.join(',')}
        className="sr-only"
        onChange={(e) => handleSelectFile(e.target.files?.[0] ?? null)}
      />

      {file && (
        <Input
          label={t('documents.titleLabel')}
          required
          ref={titleRef}
          data-field="title"
          maxLength={LIMITS.documentTitle.max}
          value={title}
          error={titleError}
          onChange={(e) => changeTitle(e.target.value)}
          onBlur={() => setTitleViolation(validateTitle(title))}
          onKeyDown={(e) => {
            // What the removed <form> used to give for free.
            if (e.key === 'Enter') {
              e.preventDefault()
              handleSubmit()
            }
          }}
        />
      )}

      {error && (
        <Alert>{error}</Alert>
      )}

      <Button
        type="button"
        onClick={handleSubmit}
        loading={uploading}
        disabled={!file}
        className="self-end px-6"
      >
        {t('documents.upload')}
      </Button>
    </div>
  )
}
