import { useEffect, useState } from 'react'
import { mensagemDeErro } from '@/lib/mensagem-de-erro'
import { plansApi } from './api'
import type { Plan } from './types'

/**
 * Planos do usuario, com o subconjunto de uma materia especifica ja
 * filtrado. O backend nao filtra por materia (GET /plans nao aceita
 * subject_id), entao a lista completa e buscada uma vez e filtrada no
 * client — usada tanto pela faixa "Geral" (todos) quanto por "Meus Planos
 * de Estudo" (desta materia).
 */
export function useSubjectPlans(subjectId: string) {
  const [todos, setTodos] = useState<Plan[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    let cancelado = false

    plansApi
      .list()
      .then((lista) => {
        if (!cancelado) setTodos(lista)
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

  const doSubject = todos.filter((p) => p.subjectId === subjectId)

  return { todos, doSubject, carregando, erro }
}
