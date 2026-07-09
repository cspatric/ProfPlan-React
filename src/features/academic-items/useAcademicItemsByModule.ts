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
        if (!cancelado) {
          // Itens sem data definida (appliesAt nulo) vao para o final da lista.
          setItems(
            [...lista].sort((a, b) => (a.appliesAt ?? '9999').localeCompare(b.appliesAt ?? '9999')),
          )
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
  }, [moduleId])

  return { items, carregando, erro }
}
