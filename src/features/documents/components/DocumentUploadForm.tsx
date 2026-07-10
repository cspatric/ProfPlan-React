import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { ACCEPTED_EXTENSIONS, MAX_SIZE_MB } from '../types'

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

export function DocumentUploadForm({
  uploading,
  onUpload,
}: {
  uploading: boolean
  onUpload: (payload: { title: string; file: File }) => Promise<void>
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [title, setTitle] = useState('')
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

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!file) return

    try {
      await onUpload({ title: title || file.name, file })
      setFile(null)
      setTitle('')
      if (inputRef.current) inputRef.current.value = ''
    } catch {
      // error message is already exposed by the hook (via the page's error prop)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-3 rounded-2xl border border-neutral-200 bg-white p-5"
    >
      <p className="text-xs font-medium text-neutral-500">
        Attach reference material for the AI to use (RAG)
      </p>

      <label
        htmlFor="document-file"
        className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-neutral-300 px-4 py-8 text-center transition hover:border-indigo-400 hover:bg-indigo-50/40"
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
        id="document-file"
        type="file"
        accept={ACCEPTED_EXTENSIONS.join(',')}
        className="sr-only"
        onChange={(e) => handleSelectFile(e.target.files?.[0] ?? null)}
      />

      {file && (
        <Input
          label="Document title:"
          required
          maxLength={255}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      )}

      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}

      <Button type="submit" loading={uploading} disabled={!file} className="self-end px-6">
        Upload
      </Button>
    </form>
  )
}
