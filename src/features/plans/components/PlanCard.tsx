import type { Plan } from '../types'

// Paleta rotativa (uma cor por indice) so para diferenciar cards visualmente
// na grade, como no mockup — sem significado semantico proprio.
const CORES = [
  'bg-blue-600',
  'bg-violet-600',
  'bg-teal-600',
  'bg-orange-600',
  'bg-lime-600',
  'bg-rose-600',
]

const formatarData = (iso: string) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })

export function PlanCard({ plano, indice }: { plano: Plan; indice: number }) {
  const cor = CORES[indice % CORES.length]

  return (
    <article className={`rounded-lg p-4 text-white shadow-sm ${cor}`}>
      <div className="flex items-start justify-between gap-2">
        <h3 className="font-semibold">
          {formatarData(plano.startsAt)} – {formatarData(plano.endsAt)}
        </h3>
        <span className="shrink-0 rounded-full bg-white/20 px-2 py-0.5 text-xs font-medium">
          {plano.classPerWeek}x/sem
        </span>
      </div>
      <p className="mt-1 text-xs text-white/80">{plano.classDurationMinutes} min por aula</p>
    </article>
  )
}
