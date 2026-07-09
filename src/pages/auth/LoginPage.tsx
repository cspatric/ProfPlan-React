import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/features/auth/useAuth'
import { mensagemDeErro } from '@/lib/mensagem-de-erro'

type LocationState = { from?: { pathname: string } }

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const destino = (location.state as LocationState | null)?.from?.pathname ?? '/'

  async function aoEnviar(evento: FormEvent) {
    evento.preventDefault()
    setErro(null)
    setEnviando(true)

    try {
      await login({ email, password })
      navigate(destino, { replace: true })
    } catch (e) {
      setErro(mensagemDeErro(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <header className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-neutral-600">Bem-vindo</h1>
        <p className="mt-1 text-sm text-neutral-500">Entre com a sua conta</p>
      </header>

      <form onSubmit={aoEnviar} className="flex flex-col gap-4" noValidate>
        <Input
          label="Email:"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <div className="flex flex-col gap-1.5">
          <Input
            label="Senha:"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <Link
            to="/recuperar-senha"
            className="self-end text-xs text-neutral-500 hover:text-indigo-600 hover:underline"
          >
            Esqueci minha senha
          </Link>
        </div>

        {erro && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {erro}
          </p>
        )}

        <Button type="submit" loading={enviando} className="mt-2 w-full py-3">
          Entrar
        </Button>
      </form>
    </>
  )
}
