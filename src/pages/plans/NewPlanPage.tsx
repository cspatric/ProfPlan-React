import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { PlanCard } from '@/features/plans/components/PlanCard'
import { plansApi } from '@/features/plans/api'
import { useSubject } from '@/features/subjects/useSubject'
import { errorMessage } from '@/lib/error-message'

export function NewPlanPage() {
  const { id } = useParams<{ id: string }>()
  const subjectId = id ?? ''
  const navigate = useNavigate()

  const { subject } = useSubject(subjectId)

  const [startsAt, setStartsAt] = useState('')
  const [endsAt, setEndsAt] = useState('')
  const [classDuration, setClassDuration] = useState('')
  const [classPerWeek, setClassPerWeek] = useState('')
  const [input, setInput] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const ready = Boolean(startsAt && endsAt && classDuration && classPerWeek)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    setError(null)
    setSubmitting(true)

    try {
      const plan = await plansApi.create({
        subject_id: subjectId,
        starts_at: startsAt,
        ends_at: endsAt,
        class_duration: Number(classDuration),
        class_per_week: Number(classPerWeek),
        input: input.trim() || undefined,
      })
      navigate(`/subjects/${plan.subjectId}`)
    } catch (e) {
      setError(errorMessage(e))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div>
      <Link
        to={`/subjects/${subjectId}`}
        className="text-xs text-neutral-500 hover:text-indigo-600 hover:underline"
      >
        ← {subject?.name ?? 'Subject'}
      </Link>

      <h1 className="mt-1 text-lg font-bold text-indigo-500">Create Plan</h1>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_320px]">
        <form
          onSubmit={handleSubmit}
          className="flex flex-col gap-4 rounded-lg bg-white p-5 shadow-sm"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Start date:"
              type="date"
              required
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
            />

            <Input
              label="End date:"
              type="date"
              required
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
            />

            <Input
              label="Class duration (min):"
              type="number"
              min={1}
              required
              value={classDuration}
              onChange={(e) => setClassDuration(e.target.value)}
            />

            <Input
              label="Classes per week:"
              type="number"
              min={1}
              required
              value={classPerWeek}
              onChange={(e) => setClassPerWeek(e.target.value)}
            />
          </div>

          <Textarea
            label="Instructions for the AI (optional):"
            placeholder="E.g.: create a plan about photosynthesis with weekly content, one hands-on activity and a final test"
            rows={5}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />

          {error && (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <Button type="submit" loading={submitting} disabled={!ready} className="self-end px-6">
            Create Plan
          </Button>
        </form>

        {/* Preview: how the plan will appear in "My Study Plans" */}
        <aside>
          <p className="mb-2 text-xs font-medium text-neutral-500">Preview</p>
          <PlanCard
            plan={{
              id: 'preview',
              subjectId,
              startsAt: startsAt || new Date().toISOString().slice(0, 10),
              endsAt: endsAt || new Date().toISOString().slice(0, 10),
              classDurationMinutes: Number(classDuration) || 0,
              classPerWeek: Number(classPerWeek) || 0,
            }}
            index={0}
          />
        </aside>
      </div>
    </div>
  )
}
