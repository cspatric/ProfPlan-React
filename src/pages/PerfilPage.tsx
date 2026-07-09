import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/features/auth/useAuth'

export function PerfilPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function sair() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <section>
      <h1 className="text-lg font-bold text-indigo-500">Perfil</h1>

      <dl className="mt-4 max-w-md divide-y divide-neutral-200 rounded-lg bg-white shadow-sm">
        <div className="flex justify-between px-4 py-3 text-sm">
          <dt className="text-neutral-500">Nome</dt>
          <dd className="font-medium text-neutral-800">{user?.name}</dd>
        </div>
        <div className="flex justify-between px-4 py-3 text-sm">
          <dt className="text-neutral-500">E-mail</dt>
          <dd className="font-medium text-neutral-800">{user?.email}</dd>
        </div>
      </dl>

      <Button variant="ghost" onClick={sair} className="mt-4">
        Sair
      </Button>
    </section>
  )
}
