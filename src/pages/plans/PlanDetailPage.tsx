import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Skeleton } from '@/components/ui/Skeleton'
import { useAcademicItemsByModule } from '@/features/academic-items/useAcademicItemsByModule'
import { useModulesByPlan } from '@/features/modules/useModulesByPlan'
import { useSubject } from '@/features/subjects/useSubject'

// Paleta rotativa (uma cor por indice), so para diferenciar modulos
// visualmente na lista, como no mockup — sem significado semantico proprio.
const CORES = [
  'bg-blue-600',
  'bg-violet-600',
  'bg-teal-600',
  'bg-orange-600',
  'bg-lime-600',
  'bg-rose-600',
]

const formatarData = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })

// Sem categoria dedicada no backend para itens gerados por IA (item_category_id
// costuma vir nulo): usamos is_graded como sinal disponivel para diferenciar
// avaliacao de atividade comum.
const rotuloItem = (isGraded: boolean) => (isGraded ? 'Avaliação' : 'Atividade')

export function PlanDetailPage() {
  const { id, planId } = useParams<{ id: string; planId: string }>()
  const subjectId = id ?? ''

  const { subject } = useSubject(subjectId)
  const { modulos, carregando: carregandoModulos } = useModulesByPlan(planId ?? '')
  const [selecionadoId, setSelecionadoId] = useState<string | null>(null)

  const indiceSelecionado = modulos.findIndex((m) => m.id === selecionadoId)
  const selecionado = indiceSelecionado >= 0 ? modulos[indiceSelecionado] : (modulos[0] ?? null)
  const corSelecionado = CORES[Math.max(indiceSelecionado, 0) % CORES.length]

  const { items, carregando: carregandoItems } = useAcademicItemsByModule(selecionado?.id ?? '')

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Link
          to={`/subjects/${subjectId}`}
          className="text-xs text-neutral-500 hover:text-indigo-600 hover:underline"
        >
          ← {subject?.name ?? 'Matéria'}
        </Link>
        <h1 className="mt-1 text-lg font-bold text-indigo-500">{subject?.name}</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="flex flex-col gap-2">
          {carregandoModulos ? (
            Array.from({ length: 5 }, (_, i) => <Skeleton key={i} className="h-9" />)
          ) : modulos.length === 0 ? (
            <p className="text-sm text-neutral-500">Nenhum módulo neste plano ainda.</p>
          ) : (
            modulos.map((modulo) => {
              const ativo = modulo.id === (selecionado?.id ?? '')
              return (
                <button
                  key={modulo.id}
                  type="button"
                  onClick={() => setSelecionadoId(modulo.id)}
                  className={`rounded-md border px-3 py-2 text-left text-sm transition ${
                    ativo
                      ? 'border-indigo-400 bg-white font-semibold text-indigo-600 shadow-sm'
                      : 'border-transparent text-neutral-500 hover:bg-white'
                  }`}
                >
                  {formatarData(modulo.startAt)}
                </button>
              )
            })
          )}
        </aside>

        <section className="rounded-lg bg-white p-5 shadow-sm">
          {carregandoModulos ? (
            <Skeleton className="h-40" />
          ) : !selecionado ? (
            <p className="text-sm text-neutral-500">
              A IA ainda está gerando os módulos deste plano. Tente novamente em instantes.
            </p>
          ) : (
            <>
              <div className="flex items-center gap-2">
                <span aria-hidden className={`size-3 shrink-0 rounded-full ${corSelecionado}`} />
                <h2 className="font-semibold text-neutral-800">{selecionado.title}</h2>
              </div>

              {selecionado.description && (
                <p className="mt-2 text-sm text-neutral-500">{selecionado.description}</p>
              )}

              <div className="mt-4 rounded-md bg-neutral-50 p-4">
                {carregandoItems ? (
                  <Skeleton className="h-24" />
                ) : items.length === 0 ? (
                  <p className="text-sm text-neutral-400">
                    Nenhum material gerado ainda para este módulo.
                  </p>
                ) : (
                  <ul className="flex flex-col gap-2">
                    {items.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center justify-between gap-3 rounded-md bg-white px-3 py-2 shadow-sm"
                      >
                        <div className="min-w-0">
                          <span
                            className={`mr-2 rounded-full px-2 py-0.5 text-xs font-medium ${
                              item.isGraded
                                ? 'bg-rose-100 text-rose-700'
                                : 'bg-indigo-100 text-indigo-700'
                            }`}
                          >
                            {rotuloItem(item.isGraded)}
                          </span>
                          <span className="text-sm text-neutral-700">{item.title}</span>
                        </div>
                        <span className="shrink-0 text-xs text-neutral-400">
                          {item.appliesAt ? formatarData(item.appliesAt) : 'Sem data'}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
