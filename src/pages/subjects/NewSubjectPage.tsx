import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { SubjectCard } from '@/features/subjects/components/SubjectCard'
import { subjectsApi } from '@/features/subjects/api'
import { errorMessage } from '@/lib/error-message'

export function NewSubjectPage() {
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [knowledgeArea, setKnowledgeArea] = useState('')
  const [description, setDescription] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const subject = await subjectsApi.createSubject({
        name,
        description: description || undefined,
        knowledge_area: knowledgeArea || undefined,
      })
      navigate(`/subjects/${subject.id}`)
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <h1 className="text-lg font-bold text-indigo-500">Create Subject</h1>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_320px]">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-lg bg-white p-5 shadow-sm"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Subject name:"
              required
              maxLength={255}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <Input
              label="Knowledge area:"
              placeholder="E.g.: STEM"
              maxLength={255}
              value={knowledgeArea}
              onChange={(e) => setKnowledgeArea(e.target.value)}
            />
          </div>

          <Textarea
            label="Description:"
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          {error && (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <Button
            type="submit"
            loading={submitting}
            disabled={!name.trim()}
            className="self-end px-6"
          >
            Create Subject
          </Button>
        </form>

        {/* Preview: how the subject will appear in "My Subjects" */}
        <aside>
          <p className="mb-2 text-xs font-medium text-neutral-500">Preview</p>
          <SubjectCard
            subject={{
              id: 'preview',
              name: name || 'Subject name',
              description: description || knowledgeArea || 'Subject description',
              knowledgeArea: knowledgeArea || null,
            }}
          />
        </aside>
      </div>
    </div>
  )
}
