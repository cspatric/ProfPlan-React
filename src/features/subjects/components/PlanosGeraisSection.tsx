import { SectionTitle } from '@/components/ui/SectionTitle'
import { Skeleton } from '@/components/ui/Skeleton'
import type { Plan } from '@/features/plans/types'
import { TeachingPlanCard } from './TeachingPlanCard'

/** Faixa "Geral": os planos de ensino mais recentes do usuario, entre materias. */
export function PlanosGeraisSection({
  planos,
  carregando,
}: {
  planos: Plan[]
  carregando: boolean
}) {
  return (
    <section>
      <SectionTitle>Geral</SectionTitle>

      {/* A faixa rola na horizontal quando os planos nao cabem. */}
      <div className="mt-3 flex gap-4 overflow-x-auto pb-2">
        {carregando
          ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-22 w-64 shrink-0" />)
          : planos.map((plano) => <TeachingPlanCard key={plano.id} plano={plano} />)}
      </div>
    </section>
  )
}
