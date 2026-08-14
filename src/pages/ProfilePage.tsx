import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { useAuth } from '@/features/auth/useAuth'

export function ProfilePage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  async function handleLogout() {
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <section>
      <h1 className="text-2xl font-bold tracking-tight text-neutral-900">Profile</h1>

      <dl className="mt-4 max-w-md divide-y divide-neutral-100 rounded-card bg-surface shadow-card">
        <div className="flex justify-between px-4 py-3 text-sm">
          <dt className="text-neutral-500">Name</dt>
          <dd className="font-medium text-neutral-800">{user?.name}</dd>
        </div>
        <div className="flex justify-between px-4 py-3 text-sm">
          <dt className="text-neutral-500">Email</dt>
          <dd className="font-medium text-neutral-800">{user?.email}</dd>
        </div>
      </dl>

      <Button variant="ghost" onClick={handleLogout} className="mt-4">
        Sign Out
      </Button>
    </section>
  )
}
