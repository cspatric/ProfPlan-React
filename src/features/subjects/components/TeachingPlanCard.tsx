import type { TeachingPlan } from '../types'

export function TeachingPlanCard({ plano }: { plano: TeachingPlan }) {
  return (
    <article className="flex w-64 shrink-0 items-center gap-3 rounded-lg bg-white p-3 shadow-sm">
      {/* Barra colorida da lateral esquerda */}
      <span aria-hidden className="h-16 w-1.5 shrink-0 rounded-full bg-indigo-500" />

      {/* Espaco reservado para a miniatura do plano */}
      <div aria-hidden className="size-12 shrink-0 rounded bg-neutral-200" />

      <div className="min-w-0">
        <h3 className="truncate text-sm font-semibold text-indigo-500">{plano.title}</h3>
        <p className="mt-0.5 text-xs text-neutral-500">{plano.scheduleLabel}</p>
      </div>
    </article>
  )
}
