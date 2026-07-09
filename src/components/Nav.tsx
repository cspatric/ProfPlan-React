import type { ReactNode } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '@/features/auth/useAuth'

const links = [
  { to: '/subjects', label: 'Subjects' },
  { to: '/library', label: 'Library' },
]

/**
 * Shell of the authenticated area: nav bar on top and, below it, the child
 * page received via children.
 */
export function Nav({ children }: { children: ReactNode }) {
  const { user } = useAuth()

  return (
    <div className="min-h-screen bg-neutral-100">
      <header className="border-b border-neutral-200 bg-neutral-50">
        <div className="mx-auto flex max-w-6xl items-center gap-8 px-6 py-4">
          <Link to="/subjects" className="text-xl font-bold text-indigo-500">
            ProfPlan
          </Link>

          <nav className="flex items-center gap-6">
            {links.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `text-sm transition ${
                    isActive
                      ? 'font-semibold text-neutral-700'
                      : 'text-neutral-500 hover:text-neutral-700'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          {/* User area: links to the profile page, where the sign-out action lives. */}
          <Link
            to="/profile"
            title="View profile"
            className="ml-auto flex h-9 w-40 items-center justify-center rounded-md bg-neutral-200 px-3 text-sm text-neutral-600 transition hover:bg-neutral-300"
          >
            <span className="truncate">{user?.name}</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-6">{children}</main>
    </div>
  )
}
