import { useCallback, useEffect, useMemo, useState } from 'react'
import { documentsApi } from './api'
import type { Document } from './types'
import { subjectsApi } from '@/features/subjects/api'
import type { Subject } from '@/features/subjects/types'
import { errorMessage } from '@/lib/error-message'
import { tabCache } from '@/lib/tab-cache'

/** A subject and everything filed under it. */
export type Folder = {
  subject: Subject
  documents: Document[]
}

/**
 * The library: every document the account owns, filed under its subject.
 *
 * Two requests, not one per subject. The documents endpoint returns the whole
 * account when no `subject_id` is given, and each row already carries the
 * `subjectId` it belongs to — so the grouping is done here, on data that has
 * already arrived, rather than by asking the server once per folder.
 *
 * Both are fetched together because neither is useful alone: a document list
 * with no subject names is a list of files with no folders.
 */
// Both halves in one entry: a document list with no subject names is a list of
// files with no folders, so a partial cache would be no better than none.
const cache = tabCache<{ documents: Document[]; subjects: Subject[] }>('library')

export function useLibrary() {
  const cached = cache.get()
  const [documents, setDocuments] = useState<Document[]>(cached?.documents ?? [])
  const [subjects, setSubjects] = useState<Subject[]>(cached?.subjects ?? [])
  const [loading, setLoading] = useState(cached === undefined)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    // Not a skeleton if something is already on screen: an explicit reload
    // should refresh the shelves, not empty them first.
    if (cache.get() === undefined) setLoading(true)
    setError(null)
    try {
      const [docs, subs] = await Promise.all([
        documentsApi.listAll(),
        subjectsApi.listSubjects(),
      ])
      cache.set({ documents: docs, subjects: subs })
      setDocuments(docs)
      setSubjects(subs)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const folders = useMemo<Folder[]>(() => {
    const bySubject = new Map<string, Document[]>()
    for (const document of documents) {
      const bucket = bySubject.get(document.subjectId)
      if (bucket) bucket.push(document)
      else bySubject.set(document.subjectId, [document])
    }
    // Driven by the subject list, not by the documents: a subject with nothing
    // in it is still a folder, and hiding it would make the library disagree
    // with the subjects screen about what exists.
    return subjects.map((subject) => ({
      subject,
      documents: bySubject.get(subject.id) ?? [],
    }))
  }, [documents, subjects])

  const remove = useCallback(async (id: string) => {
    // Optimistic: the row is gone from the screen before the request lands.
    // A failed delete puts it back via the reload in the catch.
    setDocuments((current) => current.filter((d) => d.id !== id))
    try {
      await documentsApi.remove(id)
    } catch (err) {
      setError(errorMessage(err))
      const docs = await documentsApi.listAll().catch(() => null)
      if (docs) setDocuments(docs)
    }
  }, [])

  return { folders, documents, loading, error, reload: load, remove }
}
