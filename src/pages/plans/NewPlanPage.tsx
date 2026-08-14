import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { CheckboxGroup } from '@/components/ui/CheckboxGroup'
import { DatePicker } from '@/components/ui/DatePicker'
import { Input, NumberInput } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { Select } from '@/components/ui/Select'
import { Textarea } from '@/components/ui/Textarea'
import { DocumentPicker } from '@/features/documents/components/DocumentPicker'
import { useSubjectDocuments } from '@/features/documents/useSubjectDocuments'
import { PlanCard } from '@/features/plans/components/PlanCard'
import { plansApi } from '@/features/plans/api'
import { COUNTED_KINDS, ITEM_KINDS } from '@/features/plans/item-kinds'
import type { ItemKind } from '@/features/plans/item-kinds'
import { PLAN_LEVELS } from '@/features/plans/types'
import type { PlanLevel } from '@/features/plans/types'
import { useSubject } from '@/features/subjects/useSubject'
import { useForm } from '@/lib/useForm'
import {
  LIMITS,
  all,
  integerInRange,
  isoDate,
  maxLength,
  required,
  validatePeriod,
} from '@/lib/validation'

/** Blank optional fields are omitted rather than sent as empty strings. */
const optional = (value: string) => {
  const trimmed = value.trim()
  return trimmed === '' ? undefined : trimmed
}

/**
 * A blank count means "you decide" and is left out; a typed 0 means "none of
 * those" and is sent. The two are different instructions to the planner, so
 * they must not collapse into the same payload.
 */
const count = (value: string) => (value.trim() === '' ? undefined : Number(value))

const RULES = {
  startsAt: all(required('The start date'), isoDate),
  endsAt: all(required('The end date'), isoDate),
  classDuration: all(
    required('The class duration'),
    integerInRange(LIMITS.classDuration.min, LIMITS.classDuration.max, 'The class duration'),
  ),
  classPerWeek: all(
    required('Classes per week'),
    integerInRange(LIMITS.classesPerWeek.min, LIMITS.classesPerWeek.max, 'Classes per week'),
  ),
  level: () => null,
  audience: maxLength(LIMITS.audience.max, 'The audience'),
  objectives: maxLength(LIMITS.objectives.max, 'The objectives'),
  priorKnowledge: maxLength(LIMITS.priorKnowledge.max, 'This field'),
  resources: maxLength(LIMITS.resources.max, 'The resources'),
  input: maxLength(LIMITS.aiInput.max, 'This field'),
  activityCount: integerInRange(0, LIMITS.itemsPerKind.max, 'The number of activities'),
  examCount: integerInRange(0, LIMITS.itemsPerKind.max, 'The number of exams'),
  assignmentCount: integerInRange(0, LIMITS.itemsPerKind.max, 'The number of assignments'),
}

const INITIAL = {
  startsAt: '',
  endsAt: '',
  classDuration: '',
  classPerWeek: '',
  level: '',
  audience: '',
  objectives: '',
  priorKnowledge: '',
  resources: '',
  input: '',
  activityCount: '',
  examCount: '',
  assignmentCount: '',
}

export function NewPlanPage() {
  const { id } = useParams<{ id: string }>()
  const subjectId = id ?? ''
  const navigate = useNavigate()

  const { subject } = useSubject(subjectId)
  const {
    documents,
    loading: loadingDocuments,
    uploading,
    upload,
    remove: removeDocument,
  } = useSubjectDocuments(subjectId)

  // Kept outside the form state, which holds text fields only.
  const [documentIds, setDocumentIds] = useState<string[]>([])
  const [itemKinds, setItemKinds] = useState<ItemKind[]>([])

  const form = useForm({
    initial: INITIAL,
    rules: RULES,
    // The period needs both dates, so it cannot belong to either field's rules.
    validateAll: (values) => {
      const period = validatePeriod(values.startsAt, values.endsAt)
      return period ? { endsAt: period } : {}
    },
    onSubmit: async (values) => {
      const plan = await plansApi.create({
        subject_id: subjectId,
        starts_at: values.startsAt,
        ends_at: values.endsAt,
        class_duration: Number(values.classDuration),
        class_per_week: Number(values.classPerWeek),
        level: (values.level as PlanLevel) || undefined,
        audience: optional(values.audience),
        objectives: optional(values.objectives),
        prior_knowledge: optional(values.priorKnowledge),
        resources: optional(values.resources),
        input: optional(values.input),
        document_ids: documentIds,
        activity_count: count(values.activityCount),
        exam_count: count(values.examCount),
        assignment_count: count(values.assignmentCount),
        item_kinds: itemKinds,
      })
      // Straight to the plan: the roadmap is already there and the individual
      // items keep filling in on the detail page as the workers finish them.
      navigate(`/subjects/${plan.subjectId}/plans/${plan.id}`)
    },
  })

  const { values } = form

  /*
    The one rule that spans both controls, mirroring the backend's
    `_check_composition`: asking for exams while the plan is restricted to
    kinds that exclude exams is a contradiction. Caught here so it is said next
    to the fields rather than as a 422 after the AI call was already paid for.
  */
  const contradiction = itemKinds.length
    ? (
        [
          ['activityCount', 'activities'],
          ['examCount', 'exams'],
          ['assignmentCount', 'assignments'],
        ] as const
      ).find(
        ([field]) =>
          Number(values[field]) > 0 && !itemKinds.includes(COUNTED_KINDS[field]),
      )
    : undefined

  const kindsError = contradiction
    ? `You asked for ${values[contradiction[0]]} ${contradiction[1]}, so that kind has to be ticked here.`
    : undefined

  return (
    <div>
      <Link
        to={`/subjects/${subjectId}`}
        className="hover:text-brand-600 text-xs text-neutral-500 hover:underline"
      >
        ← {subject?.name ?? 'Subject'}
      </Link>

      <h1 className="mt-1 text-2xl font-bold tracking-tight text-neutral-900">Create Plan</h1>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_320px]">
        <form
          onSubmit={form.handleSubmit}
          className="rounded-card bg-surface flex flex-col gap-6 p-6"
          noValidate
        >
          <fieldset className="flex flex-col gap-4 border-0 p-0">
            <legend className="mb-1 text-xs font-semibold tracking-wide text-neutral-400 uppercase">
              Schedule
            </legend>

            <div className="grid gap-4 sm:grid-cols-2">
              <DatePicker label="Start date:" required {...form.choice('startsAt')} />

              <DatePicker
                label="End date:"
                required
                // Nothing before the start is selectable, so the commonest
                // mistake cannot be made rather than being reported after.
                min={values.startsAt || undefined}
                {...form.choice('endsAt')}
              />

              <NumberInput
                label="Class duration:"
                required
                suffix="minutes"
                placeholder="50"
                min={LIMITS.classDuration.min}
                max={LIMITS.classDuration.max}
                {...form.field('classDuration')}
              />

              <NumberInput
                label="Classes per week:"
                required
                placeholder="2"
                min={LIMITS.classesPerWeek.min}
                max={LIMITS.classesPerWeek.max}
                {...form.field('classPerWeek')}
              />
            </div>
          </fieldset>

          <fieldset className="flex flex-col gap-4 border-0 p-0">
            <legend className="mb-1 text-xs font-semibold tracking-wide text-neutral-400 uppercase">
              What the plan should be
            </legend>
            <p className="-mt-1 text-xs text-neutral-500">
              Optional, and all of it is handed to the AI. The more you say here, the less
              you have to fix afterwards.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <Select
                label="Level:"
                placeholder="No preference"
                options={PLAN_LEVELS}
                {...form.choice('level')}
              />

              <Input
                label="Who is the class:"
                placeholder="E.g.: 9th grade, second-year undergraduates"
                maxLength={LIMITS.audience.max}
                {...form.field('audience')}
              />
            </div>

            <Textarea
              label="Learning objectives:"
              placeholder="E.g.: by the end, students should be able to solve quadratic equations and interpret their graphs"
              rows={3}
              maxLength={LIMITS.objectives.max}
              {...form.field('objectives')}
            />

            <Textarea
              label="What the class already knows:"
              placeholder="E.g.: arithmetic and first-degree equations. The AI is told not to re-teach it"
              rows={2}
              maxLength={LIMITS.priorKnowledge.max}
              {...form.field('priorKnowledge')}
            />

            <Textarea
              label="Resources available:"
              placeholder="E.g.: classroom with a projector, no lab. Activities are kept to what you have"
              rows={2}
              maxLength={LIMITS.resources.max}
              {...form.field('resources')}
            />

            <Textarea
              label="Anything else for the AI (optional):"
              placeholder="E.g.: create a plan about photosynthesis with weekly content, one hands-on activity and a final test"
              rows={4}
              maxLength={LIMITS.aiInput.max}
              {...form.field('input')}
            />
          </fieldset>

          <fieldset className="flex flex-col gap-4 border-0 p-0">
            <legend className="mb-1 text-xs font-semibold tracking-wide text-neutral-400 uppercase">
              What the plan should contain
            </legend>
            <p className="-mt-1 text-xs text-neutral-500">
              Leave a number blank and the AI decides how many. Type 0 and it writes
              none of that kind.
            </p>

            <div className="grid gap-4 sm:grid-cols-3">
              <NumberInput
                label="Activities:"
                placeholder="AI decides"
                min={0}
                max={LIMITS.itemsPerKind.max}
                {...form.field('activityCount')}
              />
              <NumberInput
                label="Exams:"
                placeholder="AI decides"
                min={0}
                max={LIMITS.itemsPerKind.max}
                {...form.field('examCount')}
              />
              <NumberInput
                label="Assignments:"
                placeholder="AI decides"
                min={0}
                max={LIMITS.itemsPerKind.max}
                {...form.field('assignmentCount')}
              />
            </div>

            <CheckboxGroup
              label="Kinds of item the plan may use:"
              options={ITEM_KINDS}
              selected={itemKinds}
              onChange={setItemKinds}
              emptyMeans="Nothing picked: the AI uses whichever kinds suit the plan."
              error={kindsError}
            />
          </fieldset>

          <fieldset className="flex flex-col gap-4 border-0 p-0">
            <legend className="mb-1 text-xs font-semibold tracking-wide text-neutral-400 uppercase">
              Material the AI should read
            </legend>
            <p className="-mt-1 text-xs text-neutral-500">
              Pick from what is already attached to this subject, or upload something
              new. Picking narrows the AI to those files; picking nothing leaves it free
              to draw on any material you have.
            </p>

            <DocumentPicker
              documents={documents}
              loading={loadingDocuments}
              uploading={uploading}
              selected={documentIds}
              onChange={setDocumentIds}
              onUpload={upload}
              onRemove={removeDocument}
            />
          </fieldset>

          {form.formError && (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {form.formError}
            </p>
          )}

          {/*
            The button stays enabled with the form incomplete on purpose: a
            disabled button that never says why is the worst of both, while
            submitting flags every missing field at once and focuses the first.
            The two cases below are different: each one says why, right here.
          */}
          <div className="flex flex-col items-end gap-2">
            {uploading && (
              <p role="status" className="text-xs text-neutral-500">
                Waiting for the upload to finish. A file that is still on its way is
                not attached to the subject yet, so the plan could not be told to use
                it.
              </p>
            )}

            <Button
              type="submit"
              loading={form.submitting}
              disabled={Boolean(kindsError) || uploading}
              className="px-6"
            >
              Create Plan
            </Button>
          </div>
        </form>

        {/* Preview: how the plan will appear in "My Study Plans" */}
        <aside>
          <p className="mb-2 text-xs font-medium text-neutral-500">Preview</p>
          <PlanCard
            plan={{
              id: 'preview',
              subjectId,
              startsAt: values.startsAt || new Date().toISOString().slice(0, 10),
              endsAt: values.endsAt || new Date().toISOString().slice(0, 10),
              classDurationMinutes: Number(values.classDuration) || 0,
              classPerWeek: Number(values.classPerWeek) || 0,
              level: (values.level as PlanLevel) || null,
              audience: optional(values.audience) ?? null,
              objectives: optional(values.objectives) ?? null,
              priorKnowledge: optional(values.priorKnowledge) ?? null,
              resources: optional(values.resources) ?? null,
            }}
            index={0}
          />
        </aside>
      </div>

      {/*
        Not dismissable: the planner call is synchronous on the backend, so
        closing this would leave a plan being created with nothing on screen
        to say so.
      */}
      <Modal open={form.submitting} title="Building your plan">
        <div className="flex items-start gap-3">
          <span
            aria-hidden
            className="border-brand-200 border-t-brand-600 mt-0.5 size-5 shrink-0 animate-spin rounded-full border-2"
          />
          <div className="flex flex-col gap-1 text-sm text-neutral-600">
            <p>The AI is drafting the modules and their activities.</p>
            <p className="text-xs text-neutral-500">
              This usually takes a few seconds, and can reach a minute. You will land on
              the plan as soon as the outline is ready; the individual activities keep
              filling in there.
            </p>
          </div>
        </div>
        <p role="status" aria-live="polite" className="sr-only">
          Creating the plan, please wait.
        </p>
      </Modal>
    </div>
  )
}
