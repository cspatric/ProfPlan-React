import { useCallback, useEffect, useRef, useState } from 'react'
import { errorMessage } from '@/lib/error-message'
import { documentsApi } from './api'
import type { Document } from './types'

const IN_PROGRESS_STATUSES: Document['status'][] = ['pending', 'processing']
const POLL_INTERVAL_MS = 3000

/**
 * Loads a subject's documents and re-fetches periodically while any of them
 * is still pending/processing — ingestion runs in an async worker, so the
 * status changes without any user action.
 */
export function useSubjectDocuments(subjectId: string) {
  const [documents, setDocuments] = useState<Document[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)

  const reload = useCallback(async () => {
    const list = await documentsApi.listBySubject(subjectId)
    setDocuments(list)
    return list
  }, [subjectId])

  useEffect(() => {
    let cancelled = false

    reload()
      .catch((e) => {
        if (!cancelled) setError(errorMessage(e))
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [reload])

  // Poll while any document is still in progress.
  const inProgress = documents.some((d) => IN_PROGRESS_STATUSES.includes(d.status))
  const reloadRef = useRef(reload)
  reloadRef.current = reload

  useEffect(() => {
    if (!inProgress) return

    const id = setInterval(() => {
      reloadRef.current().catch(() => {
        // polling error is silent: the next attempt tries again
      })
    }, POLL_INTERVAL_MS)

    return () => clearInterval(id)
  }, [inProgress])

  /** Returns the created document, so a caller can select it right away. */
  async function upload(payload: { title: string; file: File }) {
    setError(null)
    setUploading(true)
    try {
      const document = await documentsApi.upload({ subjectId, ...payload })
      setDocuments((current) => [...current, document])
      return document
    } catch (e) {
      setError(errorMessage(e))
      throw e
    } finally {
      setUploading(false)
    }
  }

  const remove = useCallback(async (id: string) => {
    await documentsApi.remove(id)
    setDocuments((current) => current.filter((document) => document.id !== id))
  }, [])

  return { documents, loading, error, uploading, upload, remove }
}
