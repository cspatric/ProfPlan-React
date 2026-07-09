import { Navigate, createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/layouts/AppLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import { EmBrevePage } from '@/pages/EmBrevePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { PerfilPage } from '@/pages/PerfilPage'
import { LoginPage } from '@/pages/auth/LoginPage'
import { RecuperarSenhaPage } from '@/pages/auth/RecuperarSenhaPage'
import { RegisterPage } from '@/pages/auth/RegisterPage'
import { NovaMateriaPage } from '@/pages/subjects/NovaMateriaPage'
import { SubjectDetailPage } from '@/pages/subjects/SubjectDetailPage'
import { SubjectsPage } from '@/pages/subjects/SubjectsPage'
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
          { index: true, element: <Navigate to="/subjects" replace /> },
          { path: '/subjects', element: <SubjectsPage /> },
          { path: '/subjects/nova', element: <NovaMateriaPage /> },
          { path: '/subjects/:id', element: <SubjectDetailPage /> },
          { path: '/subjects/:id/planos/novo', element: <EmBrevePage titulo="Criar Plano" /> },
          { path: '/planos', element: <EmBrevePage titulo="Planos de Estudo" /> },
          { path: '/perfil', element: <PerfilPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
