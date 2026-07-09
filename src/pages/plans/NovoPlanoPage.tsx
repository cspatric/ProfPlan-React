import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { PlanCard } from '@/features/plans/components/PlanCard'
import { plansApi } from '@/features/plans/api'
import { useSubject } from '@/features/subjects/useSubject'
import { mensagemDeErro } from '@/lib/mensagem-de-erro'

export function NovoPlanoPage() {
  const { id } = useParams<{ id: string }>()
  const subjectId = id ?? ''
  const navigate = useNavigate()

  const { subject } = useSubject(subjectId)

  const [startsAt, setStartsAt] = useState('')
  const [endsAt, setEndsAt] = useState('')
  const [classDuration, setClassDuration] = useState('')
  const [classPerWeek, setClassPerWeek] = useState('')
  const [input, setInput] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const pronto = Boolean(startsAt && endsAt && classDuration && classPerWeek)

  async function aoEnviar(evento: FormEvent) {
    evento.preventDefault()
    setErro(null)
    setEnviando(true)

    try {
      const plano = await plansApi.create({
        subject_id: subjectId,
        starts_at: startsAt,
        ends_at: endsAt,
        class_duration: Number(classDuration),
        class_per_week: Number(classPerWeek),
        input: input.trim() || undefined,
      })
      navigate(`/subjects/${plano.subjectId}`)
    } catch (e) {
      setErro(mensagemDeErro(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div>
      <Link
        to={`/subjects/${subjectId}`}
        className="text-xs text-neutral-500 hover:text-indigo-600 hover:underline"
      >
        ← {subject?.name ?? 'Matéria'}
      </Link>

      <h1 className="mt-1 text-lg font-bold text-indigo-500">Criar Plano</h1>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_320px]">
        <form
          onSubmit={aoEnviar}
          className="flex flex-col gap-4 rounded-lg bg-white p-5 shadow-sm"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Data de início:"
              type="date"
              required
              value={startsAt}
              onChange={(e) => setStartsAt(e.target.value)}
            />

            <Input
              label="Data de término:"
              type="date"
              required
              value={endsAt}
              onChange={(e) => setEndsAt(e.target.value)}
            />

            <Input
              label="Duração da aula (min):"
              type="number"
              min={1}
              required
              value={classDuration}
              onChange={(e) => setClassDuration(e.target.value)}
            />

            <Input
              label="Aulas por semana:"
              type="number"
              min={1}
              required
              value={classPerWeek}
              onChange={(e) => setClassPerWeek(e.target.value)}
            />
          </div>

          <Textarea
            label="Instruções para a IA (opcional):"
            placeholder="Ex.: crie um plano sobre fotossíntese com conteúdos semanais, uma atividade prática e uma prova ao final"
            rows={5}
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />

          {erro && (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {erro}
            </p>
          )}

          <Button type="submit" loading={enviando} disabled={!pronto} className="self-end px-6">
            Criar Plano
          </Button>
        </form>

        {/* Previa: como o plano vai aparecer em "Meus Planos de Estudo" */}
        <aside>
          <p className="mb-2 text-xs font-medium text-neutral-500">Prévia</p>
          <PlanCard
            plano={{
              id: 'previa',
              subjectId,
              startsAt: startsAt || new Date().toISOString().slice(0, 10),
              endsAt: endsAt || new Date().toISOString().slice(0, 10),
              classDurationMinutes: Number(classDuration) || 0,
              classPerWeek: Number(classPerWeek) || 0,
            }}
            indice={0}
          />
        </aside>
      </div>
    </div>
  )
}
