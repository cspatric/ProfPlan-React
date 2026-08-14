import { Link, Outlet, useLocation } from 'react-router-dom'

type PanelContent = {
  description: string
  buttonText: string
  to: string
}

// The side panel is the invite to the "other" screen: whoever is on login
// is invited to create an account, and vice versa.
const panels: Record<string, PanelContent> = {
  '/login': {
    description: "If you don't have an account, you can create one right now",
    buttonText: 'Create Account',
    to: '/register',
  },
  '/register': {
    description: 'If you already have an account, you can sign in right now',
    buttonText: 'Sign In',
    to: '/login',
  },
}

export function AuthLayout() {
  const { pathname } = useLocation()
  const panel = panels[pathname] ?? panels['/login']

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Presentation panel */}
      <aside className="relative flex min-h-[45vh] flex-col items-center bg-brand-500 px-6 py-10 text-white md:min-h-screen md:w-1/2">
        {/* Absolute so it doesn't shift the center block, which stays truly centered. */}
        <span className="absolute top-10 text-xl font-bold">ProfPlan</span>

        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Hello, Teacher</h2>

          <p className="max-w-xs text-sm text-brand-100">{panel.description}</p>

          <Link
            to={panel.to}
            className="rounded-control mt-2 inline-flex items-center justify-center bg-white px-8 py-2.5 text-sm font-bold text-brand-600 transition hover:bg-brand-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {panel.buttonText}
          </Link>
        </div>
      </aside>

      {/* Form */}
      <main className="flex flex-1 items-center justify-center bg-neutral-100 px-6 py-12">
        <div className="w-full max-w-xs">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
