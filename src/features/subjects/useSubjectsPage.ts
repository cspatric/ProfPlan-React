import { useEffect, useState } from 'react'
import { mensagemDeErro } from '@/lib/mensagem-de-erro'
import { subjectsApi } from './api'
import type { Subject, TeachingPlan } from './types'

type Estado = {
  subjects: Subject[]
  planos: TeachingPlan[]
  carregando: boolean
  erro: string | null
}

/** Carrega os dados das duas secoes da tela de subjects. */
export function useSubjectsPage(): Estado {
  const [subjects, setSubjects] = useState<Subject[]>([])
  const [planos, setPlanos] = useState<TeachingPlan[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    let cancelado = false

    Promise.all([subjectsApi.listSubjects(), subjectsApi.listTeachingPlans()])
      .then(([listaSubjects, listaPlanos]) => {
        if (cancelado) return
        setSubjects(listaSubjects)
        setPlanos(listaPlanos)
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
  }, [])

  return { subjects, planos, carregando, erro }
}
