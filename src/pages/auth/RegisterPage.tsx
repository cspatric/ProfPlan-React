import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { useAuth } from '@/features/auth/useAuth'
import { mensagemDeErro } from '@/lib/mensagem-de-erro'

const MIN_SENHA = 8

export function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmacao, setConfirmacao] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  // Validacao de campo so aparece depois que o usuario digitou algo,
  // para o formulario nao nascer coberto de vermelho.
  const erroSenha = password && password.length < MIN_SENHA ? `Mínimo de ${MIN_SENHA} caracteres` : undefined
  const erroConfirmacao = confirmacao && confirmacao !== password ? 'As senhas não coincidem' : undefined
  const podeEnviar = name && email && password.length >= MIN_SENHA && confirmacao === password

  async function aoEnviar(evento: FormEvent) {
    evento.preventDefault()
    if (!podeEnviar) return

    setErro(null)
    setEnviando(true)

    try {
      await register({ name, email, password })
      navigate('/', { replace: true })
    } catch (e) {
      setErro(mensagemDeErro(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <>
      <h2 className="mb-6 text-lg font-semibold text-slate-900">Criar conta</h2>

      <form onSubmit={aoEnviar} className="flex flex-col gap-4" noValidate>
        <Input
          label="Nome"
          autoComplete="name"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <Input
          label="E-mail"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Input
          label="Senha"
          type="password"
          autoComplete="new-password"
          required
          value={password}
          error={erroSenha}
          onChange={(e) => setPassword(e.target.value)}
        />

        <Input
          label="Confirmar senha"
          type="password"
          autoComplete="new-password"
          required
          value={confirmacao}
          error={erroConfirmacao}
          onChange={(e) => setConfirmacao(e.target.value)}
        />

        {erro && (
          <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {erro}
          </p>
        )}

        <Button type="submit" loading={enviando} disabled={!podeEnviar} className="mt-2">
          Criar conta
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-600">
        Já tem conta?{' '}
        <Link to="/login" className="font-medium text-indigo-600 hover:underline">
          Entrar
        </Link>
      </p>
    </>
  )
}
