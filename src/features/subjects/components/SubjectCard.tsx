import type { Subject } from '../types'

export function SubjectCard({ subject }: { subject: Subject }) {
  return (
    <article className="overflow-hidden rounded-lg bg-white shadow-sm">
      <header className="bg-indigo-500 px-4 py-3 text-white">
        <h3 className="font-semibold">{subject.name}</h3>
        <p className="text-xs text-indigo-100">{subject.description}</p>
      </header>

      <div className="relative h-16">
        {/* Miniatura sobrepondo a divisa entre o cabecalho e o corpo */}
        <div aria-hidden className="absolute -top-5 right-4 h-12 w-16 rounded bg-neutral-200" />
      </div>
    </article>
  )
}
