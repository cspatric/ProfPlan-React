import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { LanguageMenu } from '@/components/LanguageMenu'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Avatar } from '@/components/ui/Avatar'
import { BellIcon, ChevronDownIcon, CloseIcon, MenuIcon } from '@/components/ui/Icon'
import { IconButton } from '@/components/ui/IconButton'
import { Popover } from '@/components/ui/Popover'
import { useAuth } from '@/features/auth/useAuth'
import { NotificationsPanel } from '@/features/notifications/components/NotificationsPanel'
import { useNotifications } from '@/features/notifications/useNotifications'

const links = [
  { to: '/subjects', key: 'nav.subjects' },
  { to: '/library', key: 'nav.library' },
] as const

/**
 * Shell of the authenticated area: the bar on top and, below it, the child
 * page received via children.
 *
 * The bar floats as its own rounded surface over the canvas rather than
 * spanning the window behind a border, which is what makes the whole screen
 * read as panels on a page instead of stacked strips.
 *
 * On a phone the page links come out of the bar and into a menu under it. They
 * had to go somewhere: the bar carries a wordmark, two links and now four
 * controls, and at 360px that is about 120px more than there is. Everything
 * else stays put — collapsing the controls as well would hide the account and
 * the theme behind two taps to save a row that fits.
 */
export function Nav({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const { t } = useTranslation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [bellOpen, setBellOpen] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const notifications = useNotifications()

  // A tap on a link navigates and leaves the panel open over the new page,
  // covering the thing it just took you to.
  useEffect(() => setNavOpen(false), [location.pathname])

  async function handleLogout() {
    setMenuOpen(false)
    await logout()
    navigate('/login')
  }

  return (
    <div className="bg-canvas min-h-screen">
      {/*
        The gap above the bar is padding here, not a margin on the bar itself.
        A top margin on the first child collapses straight out through both of
        these wrappers — neither has padding or a border to contain it — and
        takes the tinted background with it: the canvas would start sixteen
        pixels down the page and those sixteen pixels would show the browser's
        white, as a band across the top of every screen.
      */}
      <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-6">
        <header className="rounded-card bg-surface flex items-center gap-2 px-3 py-3 sm:gap-6 sm:px-4">
          {/* Phone only. Sits before the wordmark because that is where a
              person's thumb already is on this shape of screen. */}
          <button
            type="button"
            onClick={() => setNavOpen((v) => !v)}
            aria-expanded={navOpen}
            aria-controls="page-links"
            aria-label={navOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            className="focus-visible:outline-brand-500 grid size-9 shrink-0 place-items-center rounded-full text-neutral-500 transition hover:bg-neutral-100 hover:text-neutral-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:hidden"
          >
            {navOpen ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
          </button>

          {/* The wordmark carries the brand on its own. There used to be a
              violet tile with a P in it as well, which meant the colour was
              spent twice in the same 200 pixels and neither said anything the
              other did not. */}
          <Link
            to="/subjects"
            // brand-600, not brand-500. The 500 is the button fill and it is
            // measured for white text sitting ON it; as text sitting on white
            // it is the other direction, and it lands at 3.19:1 against the
            // 4.5:1 floor for anything under 18.66px bold. The 600 clears it,
            // and in dark mode it is the step that lightens (see index.css).
            className="text-brand-600 shrink-0 text-base font-extrabold tracking-tight sm:text-lg"
          >
            ProfPlan
          </Link>

          {/* Plain text tabs. The active one is the brand colour rather than a
              filled pill: the pill was a second violet block competing with
              the primary action on every screen, and weight plus colour marks
              the current page without adding a shape. */}
          <nav className="hidden items-center gap-5 sm:flex">
            {links.map(({ to, key }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `text-sm transition ${
                    isActive
                      ? 'text-brand-600 font-semibold'
                      : 'text-neutral-500 hover:text-neutral-800'
                  }`
                }
              >
                {t(key)}
              </NavLink>
            ))}
          </nav>

          {/*
            The controls share one muted well instead of floating loose on the
            white bar. It gives the right end a single shape, which is what
            balances the wordmark at the other end now that the wordmark is
            type rather than a block.
          */}
          <div className="rounded-control ml-auto flex shrink-0 items-center gap-0.5 bg-neutral-200/60 p-1 sm:gap-1">
            <ThemeToggle />
            <LanguageMenu />

            <div className="relative">
              <IconButton
                id="notifications-button"
                onClick={() => {
                  setBellOpen((v) => !v)
                  setMenuOpen(false)
                }}
                aria-haspopup="dialog"
                aria-expanded={bellOpen}
                label={
                  notifications.unread > 0
                    ? `${t('nav.notifications')} — ${t('notifications.unread', {
                        count: notifications.unread,
                      })}`
                    : t('nav.notifications')
                }
              >
                <BellIcon className="size-5" />
                {/* A dot, not a number. The count is in the accessible name,
                    where a screen reader gets it; on screen, "there is
                    something new" is the whole message and a digit at this size
                    is a smudge. */}
                {notifications.unread > 0 && (
                  <span
                    aria-hidden
                    className="bg-brand-500 ring-surface absolute top-1 right-1 size-2 rounded-full ring-2"
                  />
                )}
              </IconButton>

              <Popover
                open={bellOpen}
                onClose={() => setBellOpen(false)}
                labelledBy="notifications-button"
              >
                <NotificationsPanel
                  items={notifications.items}
                  unread={notifications.unread}
                  loaded={notifications.loaded}
                  onRead={notifications.markRead}
                  onReadAll={notifications.markAllRead}
                  onNavigate={() => setBellOpen(false)}
                />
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
                className="focus-visible:outline-brand-500 flex items-center gap-2 rounded-full py-0.5 pr-1 pl-0.5 transition hover:bg-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 sm:pr-2"
              >
                <Avatar name={user?.name ?? ''} src={user?.profilePicture} size="sm" />
                <span className="hidden max-w-32 truncate text-sm font-medium text-neutral-700 lg:block">
                  {user?.name}
                </span>
                <ChevronDownIcon className="hidden size-4 text-neutral-400 sm:block" />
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
                    {t('nav.profile')}
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="block w-full rounded-xl px-2.5 py-2 text-left text-sm text-red-600 transition hover:bg-red-50"
                  >
                    {t('nav.signOut')}
                  </button>
                </div>
              </Popover>
            </div>
          </div>
        </header>

        {/* The page links, on a phone. Its own panel under the bar rather than
            a drawer over the page: there are two of them, and a full-screen
            overlay for two links is a gesture people have to dismiss. */}
        {navOpen && (
          <nav
            id="page-links"
            className="rounded-card bg-surface mt-2 flex flex-col p-1.5 sm:hidden"
          >
            {links.map(({ to, key }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2.5 text-sm transition ${
                    isActive
                      ? 'text-brand-600 bg-brand-50 font-semibold'
                      : 'text-neutral-700 hover:bg-neutral-100'
                  }`
                }
              >
                {t(key)}
              </NavLink>
            ))}
          </nav>
        )}

        {/* An account that came from Google has no password, so Google is
            the only way back in. Saying so here, once, beats letting the
            person find out on the sign-in page that theirs does not work. */}
        {user && !user.hasPassword && (
          <div className="rounded-card mt-4 flex flex-wrap items-center gap-3 border border-amber-200 bg-amber-50 px-4 py-3">
            <p className="min-w-0 flex-1 text-sm text-amber-900">{t('nav.noPassword')}</p>
            <Link
              to="/set-password"
              className="rounded-control bg-brand-500 hover:bg-brand-600 px-3.5 py-1.5 text-sm font-semibold text-white transition"
            >
              {t('nav.setPassword')}
            </Link>
          </div>
        )}

        <main className="py-6">{children}</main>
      </div>
    </div>
  )
}
