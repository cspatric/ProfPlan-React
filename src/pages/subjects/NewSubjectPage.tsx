import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert } from '@/components/ui/Alert'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { AppearancePicker } from '@/features/catalogs/components/AppearancePicker'
import { useCatalogs } from '@/features/catalogs/useCatalogs'
import { SubjectCard } from '@/features/subjects/components/SubjectCard'
import { subjectsApi } from '@/features/subjects/api'
import { useForm } from '@/lib/useForm'
import { LIMITS, all, maxLength, required } from '@/lib/validation'

const RULES = {
  name: all(required('The subject name'), maxLength(LIMITS.subjectName.max, 'The subject name')),
  knowledgeArea: maxLength(LIMITS.knowledgeArea.max, 'The knowledge area'),
  description: maxLength(LIMITS.description.max, 'The description'),
}

export function NewSubjectPage() {
  const navigate = useNavigate()
  const { icons, colors, loading: loadingCatalogs } = useCatalogs()

  // Ids, not text: kept out of the form state, which holds strings only.
  const [iconId, setIconId] = useState<string | null>(null)
  const [colorId, setColorId] = useState<string | null>(null)

  const form = useForm({
    initial: { name: '', knowledgeArea: '', description: '' },
    rules: RULES,
    onSubmit: async (values) => {
      const subject = await subjectsApi.createSubject({
        name: values.name.trim(),
        description: values.description.trim() || undefined,
        knowledge_area: values.knowledgeArea.trim() || undefined,
        icon_id: iconId ?? undefined,
        color_id: colorId ?? undefined,
      })
      navigate(`/subjects/${subject.id}`)
    },
  })

  const { values } = form

  return (
    <div>
      <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Create Subject</h1>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_320px]">
        <form
          onSubmit={form.handleSubmit}
          className="rounded-card bg-surface flex flex-col gap-5 p-6"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Subject name:"
              required
              maxLength={LIMITS.subjectName.max}
              {...form.field('name')}
            />

            <Input
              label="Knowledge area:"
              placeholder="E.g.: STEM"
              maxLength={LIMITS.knowledgeArea.max}
              {...form.field('knowledgeArea')}
            />
          </div>

          <Textarea
            label="Description:"
            rows={5}
            maxLength={LIMITS.description.max}
            {...form.field('description')}
          />

          <fieldset className="flex flex-col gap-4 border-0 p-0">
            <legend className="mb-1 text-xs font-semibold tracking-wide text-neutral-400 uppercase">
              Appearance
            </legend>
            <p className="-mt-1 text-xs text-neutral-500">
              Optional, and only for finding this subject quickly in a list. The preview
              on the right updates as you pick.
            </p>

            <AppearancePicker
              icons={icons}
              colors={colors}
              loading={loadingCatalogs}
              iconId={iconId}
              colorId={colorId}
              onIconChange={setIconId}
              onColorChange={setColorId}
            />
          </fieldset>

          {form.formError && (
            <Alert>{form.formError}</Alert>
          )}

          <Button type="submit" loading={form.submitting} className="self-end px-6">
            Create Subject
          </Button>
        </form>

        {/* Preview: how the subject will appear in "My Subjects". `self-start`
            because the card inside is h-full, so without it the preview grows
            to the height of the form beside it and reads as an empty panel. */}
        <aside className="self-start">
          <p className="mb-2 text-xs font-medium text-neutral-500">Preview</p>
          <SubjectCard
            icons={icons}
            colors={colors}
            subject={{
              id: 'preview',
              name: values.name || 'Subject name',
              description: values.description || values.knowledgeArea || 'Subject description',
              knowledgeArea: values.knowledgeArea || null,
              iconId,
              colorId,
            }}
          />
        </aside>
      </div>
    </div>
  )
}
