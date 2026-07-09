import { useAuth } from '@/features/auth/useAuth'

export function PerfilPage() {
  const { user } = useAuth()

  return (
    <section>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">Perfil</h1>

      <dl className="mt-6 divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white">
        <div className="flex justify-between px-4 py-3 text-sm">
          <dt className="text-slate-500">Nome</dt>
          <dd className="font-medium text-slate-900">{user?.name}</dd>
        </div>
        <div className="flex justify-between px-4 py-3 text-sm">
          <dt className="text-slate-500">E-mail</dt>
          <dd className="font-medium text-slate-900">{user?.email}</dd>
        </div>
      </dl>
    </section>
  )
}
