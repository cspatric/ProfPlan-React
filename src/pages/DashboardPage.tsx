import { useAuth } from '@/features/auth/useAuth'

export function DashboardPage() {
  const { user } = useAuth()

  return (
    <section>
      <h1 className="text-2xl font-bold tracking-tight text-slate-900">
        Olá, {user?.name}
      </h1>
      <p className="mt-2 text-slate-600">
        Esta é uma rota protegida. Só usuários autenticados chegam aqui.
      </p>
    </section>
  )
}
