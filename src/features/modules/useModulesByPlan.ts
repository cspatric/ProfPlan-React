import { useEffect, useState } from 'react'
import { mensagemDeErro } from '@/lib/mensagem-de-erro'
import { modulesApi } from './api'
import type { Module } from './types'

/** Modulos de um plano, ordenados por data de inicio. */
export function useModulesByPlan(planId: string) {
  const [modulos, setModulos] = useState<Module[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    if (!planId) {
      setModulos([])
      setCarregando(false)
      return
    }

    let cancelado = false
    setCarregando(true)

    modulesApi
      .listByPlan(planId)
      .then((lista) => {
        if (!cancelado) {
          setModulos([...lista].sort((a, b) => a.startAt.localeCompare(b.startAt)))
        }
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
  }, [planId])

  return { modulos, carregando, erro }
}
