import { useCallback, useEffect, useRef, useState } from 'react'
import { mensagemDeErro } from '@/lib/mensagem-de-erro'
import { documentsApi } from './api'
import type { Document } from './types'

const STATUS_EM_ANDAMENTO: Document['status'][] = ['pending', 'processing']
const INTERVALO_POLL_MS = 3000

/**
 * Carrega os documentos de uma materia e reconsulta periodicamente enquanto
 * algum deles ainda esta pending/processing — a ingestao roda num worker
 * assincrono, entao o status muda sem nenhuma acao do usuario.
 */
export function useSubjectDocuments(subjectId: string) {
  const [documents, setDocuments] = useState<Document[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  const recarregar = useCallback(async () => {
    const lista = await documentsApi.listBySubject(subjectId)
    setDocuments(lista)
    return lista
  }, [subjectId])

  useEffect(() => {
    let cancelado = false

    recarregar()
      .catch((e) => {
        if (!cancelado) setErro(mensagemDeErro(e))
      })
      .finally(() => {
        if (!cancelado) setCarregando(false)
      })

    return () => {
      cancelado = true
    }
  }, [recarregar])

  // Poll enquanto houver documento em andamento.
  const emAndamento = documents.some((d) => STATUS_EM_ANDAMENTO.includes(d.status))
  const recarregarRef = useRef(recarregar)
  recarregarRef.current = recarregar

  useEffect(() => {
    if (!emAndamento) return

    const id = setInterval(() => {
      recarregarRef.current().catch(() => {
        // erro de polling e silencioso: a proxima tentativa tenta de novo
      })
    }, INTERVALO_POLL_MS)

    return () => clearInterval(id)
  }, [emAndamento])

  async function upload(payload: { title: string; file: File }) {
    setErro(null)
    setEnviando(true)
    try {
      const documento = await documentsApi.upload({ subjectId, ...payload })
      setDocuments((atual) => [...atual, documento])
    } catch (e) {
      setErro(mensagemDeErro(e))
      throw e
    } finally {
      setEnviando(false)
    }
  }

  return { documents, carregando, erro, enviando, upload }
}
