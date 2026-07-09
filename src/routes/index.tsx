import { createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/layouts/AppLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import { DashboardPage } from '@/pages/DashboardPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { PerfilPage } from '@/pages/PerfilPage'
import { LoginPage } from '@/pages/auth/LoginPage'
import { RecuperarSenhaPage } from '@/pages/auth/RecuperarSenhaPage'
import { RegisterPage } from '@/pages/auth/RegisterPage'
import { GuestRoute } from './GuestRoute'
import { ProtectedRoute } from './ProtectedRoute'

export const router = createBrowserRouter([
  {
    // Rotas publicas: inacessiveis para quem ja esta autenticado.
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
          { path: '/recuperar-senha', element: <RecuperarSenhaPage /> },
        ],
      },
    ],
  },
  {
    // Rotas privadas: exigem sessao valida.
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: '/perfil', element: <PerfilPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
