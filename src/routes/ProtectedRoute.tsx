import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '@/features/auth/useAuth'
import { TelaDeCarregamento } from '@/components/TelaDeCarregamento'

/**
 * Bloqueia rotas privadas. Enquanto a sessao esta sendo restaurada nao
 * redireciona nada — senao um reload em rota protegida jogaria o usuario
 * autenticado para o login antes de o token ser validado.
 */
export function ProtectedRoute() {
  const { autenticado, carregando } = useAuth()
  const location = useLocation()

  if (carregando) return <TelaDeCarregamento />

  if (!autenticado) {
    // `state.from` permite voltar ao destino original apos o login.
    return <Navigate to="/login" replace state={{ from: location }} />
  }

  return <Outlet />
}
