import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/features/auth/useAuth'
import { TelaDeCarregamento } from '@/components/TelaDeCarregamento'

/** Impede que um usuario ja autenticado veja login/registro. */
export function GuestRoute() {
  const { autenticado, carregando } = useAuth()

  if (carregando) return <TelaDeCarregamento />
  if (autenticado) return <Navigate to="/" replace />

  return <Outlet />
}
