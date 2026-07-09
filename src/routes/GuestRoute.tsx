import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/features/auth/useAuth'
import { TelaDeCarregamento } from '@/components/TelaDeCarregamento'

type LocationState = { from?: { pathname: string } }

/** Impede que um usuario ja autenticado veja login/registro. */
export function GuestRoute() {
  const { autenticado, carregando } = useAuth()
  const location = useLocation()

  if (carregando) return <TelaDeCarregamento />

  if (autenticado) {
    // Quando o login acontece, este guard re-renderiza antes de a pagina
    // conseguir navegar. Por isso ele precisa conhecer o mesmo destino:
    // senao venceria a corrida e mandaria o usuario para "/".
    const destino = (location.state as LocationState | null)?.from?.pathname ?? '/'
    return <Navigate to={destino} replace />
  }

  return <Outlet />
}
