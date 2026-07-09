import type { IngestionStatus } from '../types'

const ESTILOS: Record<IngestionStatus, string> = {
  pending: 'bg-neutral-100 text-neutral-600',
  processing: 'bg-amber-100 text-amber-700',
  indexed: 'bg-emerald-100 text-emerald-700',
  failed: 'bg-red-100 text-red-700',
}

const ROTULOS: Record<IngestionStatus, string> = {
  pending: 'Na fila',
  processing: 'Processando',
  indexed: 'Indexado',
  failed: 'Falhou',
}

export function StatusBadge({ status }: { status: IngestionStatus }) {
  return (
    <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${ESTILOS[status]}`}>
      {ROTULOS[status]}
    </span>
  )
}
