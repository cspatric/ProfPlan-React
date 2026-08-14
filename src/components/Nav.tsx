import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Avatar } from '@/components/ui/Avatar'
import { BellIcon, ChevronDownIcon } from '@/components/ui/Icon'
import { Popover } from '@/components/ui/Popover'
import { useAuth } from '@/features/auth/useAuth'

const links = [
  { to: '/subjects', label: 'Subjects' },
  { to: '/library', label: 'Library' },
]

/**
 * Shell of the authenticated area: the bar on top and, below it, the child
 * page received via children.
 *
 * The bar floats as its own rounded surface over the canvas rather than
 * spanning the window behind a border, which is what makes the whole screen
 * read as panels on a page instead of stacked strips.
 */
export function Nav({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [bellOpen, setBellOpen] = useState(false)

  async function handleLogout() {
    setMenuOpen(false)
    await logout()
    navigate('/login')
  }

  return (
    <div className="bg-canvas min-h-screen">
      <div className="mx-auto max-w-6xl px-6">
        <header className="rounded-card bg-surface shadow-card mt-4 flex items-center gap-6 px-4 py-3">
          <Link to="/subjects" className="flex shrink-0 items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-linear-to-br from-brand-500 to-brand-400 text-sm font-black text-white">
              P
            </span>
            <span className="text-base font-bold tracking-tight text-neutral-800">
              ProfPlan
            </span>
          </Link>

          {/* Pill tabs: the active one is a filled shape, not an underline,
              so it reads at a glance on a busy screen. */}
          <nav className="flex items-center gap-1">
            {links.map(({ to, label }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `rounded-control px-3.5 py-1.5 text-sm transition ${
                    isActive
                      ? 'bg-brand-500 font-semibold text-white'
                      : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-800'
                  }`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <div className="relative">
              <button
                type="button"
                id="notifications-button"
                onClick={() => {
                  setBellOpen((v) => !v)
                  setMenuOpen(false)
                }}
                aria-haspopup="dialog"
                aria-expanded={bellOpen}
                aria-label="Notifications"
                className="grid size-10 place-items-center rounded-full text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
              >
                <BellIcon className="size-5" />
              </button>

              <Popover
                open={bellOpen}
                onClose={() => setBellOpen(false)}
                labelledBy="notifications-button"
              >
                <div className="px-4 py-3">
                  <p className="text-sm font-semibold text-neutral-800">Notifications</p>
                </div>
                {/*
                  Honest empty state. There is no notification source in the
                  backend yet: the events worth surfacing (a document finished
                  indexing, a plan generation completed or partially failed)
                  live on rows nobody polls for. Wiring this up needs an
                  endpoint; until then it says so rather than inventing items.
                */}
                <div className="border-t border-neutral-100 px-4 py-6 text-center">
                  <p className="text-sm text-neutral-500">You are up to date</p>
                  <p className="mt-1 text-xs text-neutral-400">
                    Document and plan updates will show up here.
                  </p>
                </div>
              </Popover>
            </div>

            <div className="relative">
              <button
                type="button"
                id="account-button"
                onClick={() => {
                  setMenuOpen((v) => !v)
                  setBellOpen(false)
                }}
                aria-haspopup="dialog"
                aria-expanded={menuOpen}
                className="flex items-center gap-2 rounded-full py-1 pr-2 pl-1 transition hover:bg-neutral-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-500"
              >
                <Avatar name={user?.name ?? ''} src={user?.profilePicture} size="sm" />
                <span className="hidden max-w-32 truncate text-sm font-medium text-neutral-700 sm:block">
                  {user?.name}
                </span>
                <ChevronDownIcon className="size-4 text-neutral-400" />
              </button>

              <Popover
                open={menuOpen}
                onClose={() => setMenuOpen(false)}
                labelledBy="account-button"
              >
                <div className="flex items-center gap-3 px-4 py-3">
                  <Avatar name={user?.name ?? ''} src={user?.profilePicture} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-neutral-800">
                      {user?.name}
                    </p>
                    <p className="truncate text-xs text-neutral-500">{user?.email}</p>
                  </div>
                </div>

                <div className="border-t border-neutral-100 p-1.5">
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="block rounded-xl px-2.5 py-2 text-sm text-neutral-700 transition hover:bg-neutral-100"
                  >
                    Profile
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="block w-full rounded-xl px-2.5 py-2 text-left text-sm text-red-600 transition hover:bg-red-50"
                  >
                    Sign out
                  </button>
                </div>
              </Popover>
            </div>
          </div>
        </header>

        {/* An account that came from Google has no password, so Google is
            the only way back in. Saying so here, once, beats letting the
            person find out on the sign-in page that theirs does not work. */}
        {user && !user.hasPassword && (
          <div className="rounded-card mt-4 flex flex-wrap items-center gap-3 border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="flex-1 text-sm text-amber-900">
              Your account has no password yet. Set one to sign in with your email as
              well as with Google.
            </p>
            <Link
              to="/set-password"
              className="rounded-control bg-brand-500 hover:bg-brand-600 px-3.5 py-1.5 text-sm font-semibold text-white transition"
            >
              Set a password
            </Link>
          </div>
        )}

        <main className="py-6">{children}</main>
      </div>
    </div>
  )
}
