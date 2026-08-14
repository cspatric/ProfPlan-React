import { Navigate, createBrowserRouter } from 'react-router-dom'
import { AppLayout } from '@/layouts/AppLayout'
import { AuthLayout } from '@/layouts/AuthLayout'
import { ComingSoonPage } from '@/pages/ComingSoonPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { SetPasswordPage } from '@/pages/SetPasswordPage'
import { ForgotPasswordPage } from '@/pages/auth/ForgotPasswordPage'
import { LoginPage } from '@/pages/auth/LoginPage'
import { RegisterPage } from '@/pages/auth/RegisterPage'
import { ResetPasswordPage } from '@/pages/auth/ResetPasswordPage'
import { VerifyEmailPage } from '@/pages/auth/VerifyEmailPage'
import { ItemDetailPage } from '@/pages/plans/ItemDetailPage'
import { NewPlanPage } from '@/pages/plans/NewPlanPage'
import { PlanDetailPage } from '@/pages/plans/PlanDetailPage'
import { NewSubjectPage } from '@/pages/subjects/NewSubjectPage'
import { SubjectDetailPage } from '@/pages/subjects/SubjectDetailPage'
import { SubjectsPage } from '@/pages/subjects/SubjectsPage'
import { GuestRoute } from './GuestRoute'
import { ProtectedRoute } from './ProtectedRoute'

export const router = createBrowserRouter([
  {
    // Public routes: inaccessible to whoever is already authenticated.
    element: <GuestRoute />,
    children: [
      {
        element: <AuthLayout />,
        children: [
          { path: '/login', element: <LoginPage /> },
          { path: '/register', element: <RegisterPage /> },
          { path: '/forgot-password', element: <ForgotPasswordPage /> },
          // The two addresses the account emails link to; see
          // auth/domain/emails.py on the backend, which builds them.
          { path: '/reset-password', element: <ResetPasswordPage /> },
          { path: '/verify-email', element: <VerifyEmailPage /> },
        ],
      },
    ],
  },
  {
    // Private routes: require a valid session.
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { index: true, element: <Navigate to="/subjects" replace /> },
          { path: '/subjects', element: <SubjectsPage /> },
          { path: '/subjects/new', element: <NewSubjectPage /> },
          { path: '/subjects/:id', element: <SubjectDetailPage /> },
          { path: '/subjects/:id/plans/new', element: <NewPlanPage /> },
          { path: '/subjects/:id/plans/:planId', element: <PlanDetailPage /> },
          {
            path: '/subjects/:id/plans/:planId/items/:itemId',
            element: <ItemDetailPage />,
          },
          { path: '/library', element: <ComingSoonPage title="Library" /> },
          { path: '/profile', element: <ProfilePage /> },
          { path: '/set-password', element: <SetPasswordPage /> },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
])
