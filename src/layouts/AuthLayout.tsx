import { Link, Outlet, useLocation } from 'react-router-dom'

type ConteudoPainel = {
  descricao: string
  textoBotao: string
  para: string
}

// O painel lateral e o convite para a "outra" tela: quem esta no login
// e convidado a criar conta, e vice-versa.
const paineis: Record<string, ConteudoPainel> = {
  '/login': {
    descricao: 'Se você não tiver uma conta você pode criar uma agora mesmo',
    textoBotao: 'Criar Conta',
    para: '/register',
  },
  '/register': {
    descricao: 'Se você já tiver uma conta você pode entrar nela agora mesmo',
    textoBotao: 'Entrar',
    para: '/login',
  },
}

export function AuthLayout() {
  const { pathname } = useLocation()
  const painel = paineis[pathname] ?? paineis['/login']

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Painel de apresentacao */}
      <aside className="relative flex min-h-[45vh] flex-col items-center bg-indigo-500 px-6 py-10 text-white md:min-h-screen md:w-1/2">
        {/* Absoluto para nao deslocar o bloco central, que fica de fato centralizado. */}
        <span className="absolute top-10 text-xl font-bold">ProfPlan</span>

        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <h2 className="text-3xl font-bold tracking-tight md:text-4xl">Ola, Professor</h2>

          <p className="max-w-xs text-sm text-indigo-100">{painel.descricao}</p>

          <Link
            to={painel.para}
            className="mt-2 inline-flex items-center justify-center rounded-lg bg-white px-8 py-2.5 text-sm font-bold text-indigo-600 transition hover:bg-indigo-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {painel.textoBotao}
          </Link>
        </div>
      </aside>

      {/* Formulario */}
      <main className="flex flex-1 items-center justify-center bg-neutral-100 px-6 py-12">
        <div className="w-full max-w-xs">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
