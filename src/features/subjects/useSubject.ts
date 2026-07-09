import { useEffect, useState } from 'react'
import { mensagemDeErro } from '@/lib/mensagem-de-erro'
import { subjectsApi } from './api'
import type { Subject } from './types'

export function useSubject(id: string) {
  const [subject, setSubject] = useState<Subject | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    let cancelado = false
    setCarregando(true)

    subjectsApi
      .getSubject(id)
      .then((s) => {
        if (!cancelado) setSubject(s)
      })
      .catch((e) => {
        if (!cancelado) setErro(mensagemDeErro(e))
      })
      .finally(() => {
        if (!cancelado) setCarregando(false)
      })

    return () => {
      cancelado = true
    }
  }, [id])

  return { subject, carregando, erro }
}
