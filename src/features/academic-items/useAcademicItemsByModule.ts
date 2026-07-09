import { useEffect, useState } from 'react'
import { mensagemDeErro } from '@/lib/mensagem-de-erro'
import { academicItemsApi } from './api'
import type { AcademicItem } from './types'

/** Itens academicos (materiais/atividades) de um modulo. */
export function useAcademicItemsByModule(moduleId: string) {
  const [items, setItems] = useState<AcademicItem[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  useEffect(() => {
    if (!moduleId) {
      setItems([])
      setCarregando(false)
      return
    }

    let cancelado = false
    setCarregando(true)

    academicItemsApi
      .listByModule(moduleId)
      .then((lista) => {
        if (!cancelado) setItems(lista)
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
  }, [moduleId])

  return { items, carregando, erro }
}
