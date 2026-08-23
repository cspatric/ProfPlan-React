import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Alert } from '@/components/ui/Alert'
import { BackLink } from '@/components/ui/BackLink'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { AppearancePicker } from '@/features/catalogs/components/AppearancePicker'
import { useCatalogs } from '@/features/catalogs/useCatalogs'
import { SubjectCard } from '@/features/subjects/components/SubjectCard'
import { useTranslation } from 'react-i18next'
import { subjectsApi } from '@/features/subjects/api'
import { useForm } from '@/lib/useForm'
import { LIMITS, all, maxLength, required } from '@/lib/validation'

const RULES = {
  name: all(required('fields.subjectName'), maxLength(LIMITS.subjectName.max, 'fields.subjectName')),
  knowledgeArea: maxLength(LIMITS.knowledgeArea.max, 'fields.knowledgeArea'),
  description: maxLength(LIMITS.description.max, 'fields.description'),
}

export function NewSubjectPage() {
  const navigate = useNavigate()
  const { icons, colors, loading: loadingCatalogs } = useCatalogs()

  // Ids, not text: kept out of the form state, which holds strings only.
  const [iconId, setIconId] = useState<string | null>(null)
  const [colorId, setColorId] = useState<string | null>(null)

  const { t } = useTranslation()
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
      {/* One level up is the list, which is also where this form navigates on
          success — so the way back and the way forward agree. */}
      <BackLink to="/subjects">{t('subjects.count')}</BackLink>

      <h1 className="mt-4 text-2xl font-bold tracking-tight text-neutral-900">
        {t('subjects.create')}
      </h1>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_320px]">
        <form
          onSubmit={form.handleSubmit}
          className="rounded-card bg-surface flex flex-col gap-5 p-6"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label={t('subjects.nameLabel')}
              required
              maxLength={LIMITS.subjectName.max}
              {...form.field('name')}
            />

            <Input
              label={t('subjects.knowledgeAreaLabel')}
              placeholder={t('subjects.knowledgeAreaExample')}
              maxLength={LIMITS.knowledgeArea.max}
              {...form.field('knowledgeArea')}
            />
          </div>

          <Textarea
            label={t('subjects.descriptionLabel')}
            rows={5}
            maxLength={LIMITS.description.max}
            {...form.field('description')}
          />

          <fieldset className="flex flex-col gap-4 border-0 p-0">
            <legend className="mb-1 text-xs font-semibold tracking-wide text-neutral-500 uppercase">
              {t('subjects.appearance')}
            </legend>
            <p className="-mt-1 text-xs text-neutral-500">
              {t('subjects.appearanceHint')}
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
            {t('subjects.create')}
          </Button>
        </form>

        {/* Preview: how the subject will appear in "My Subjects". `self-start`
            because the card inside is h-full, so without it the preview grows
            to the height of the form beside it and reads as an empty panel. */}
        <aside className="self-start">
          <p className="mb-2 text-xs font-medium text-neutral-500">{t('common.preview')}</p>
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
