import { useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { EXTENSOES_ACEITAS, TAMANHO_MAXIMO_MB } from '../types'

function validarArquivo(file: File): string | null {
  const extensao = `.${file.name.split('.').pop()?.toLowerCase()}`
  if (!EXTENSOES_ACEITAS.includes(extensao)) {
    return `Formato não suportado. Use: ${EXTENSOES_ACEITAS.join(', ')}`
  }
  if (file.size > TAMANHO_MAXIMO_MB * 1024 * 1024) {
    return `Arquivo maior que ${TAMANHO_MAXIMO_MB} MB`
  }
  return null
}

export function DocumentUploadForm({
  enviando,
  onEnviar,
}: {
  enviando: boolean
  onEnviar: (payload: { title: string; file: File }) => Promise<void>
}) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [file, setFile] = useState<File | null>(null)
  const [title, setTitle] = useState('')
  const [erro, setErro] = useState<string | null>(null)

  function aoSelecionarArquivo(selecionado: File | null) {
    setErro(null)
    if (!selecionado) {
      setFile(null)
      return
    }

    const problema = validarArquivo(selecionado)
    if (problema) {
      setErro(problema)
      setFile(null)
      if (inputRef.current) inputRef.current.value = ''
      return
    }

    setFile(selecionado)
    // Pre-preenche o titulo com o nome do arquivo, sem a extensao.
    if (!title) setTitle(selecionado.name.replace(/\.[^.]+$/, ''))
  }

  async function aoEnviar(evento: FormEvent) {
    evento.preventDefault()
    if (!file) return

    try {
      await onEnviar({ title: title || file.name, file })
      setFile(null)
      setTitle('')
      if (inputRef.current) inputRef.current.value = ''
    } catch {
      // mensagem de erro ja e exposta pelo hook (via prop de erro na pagina)
    }
  }

  return (
    <form onSubmit={aoEnviar} className="flex flex-col gap-3 rounded-lg bg-white p-5 shadow-sm">
      <p className="text-xs font-medium text-neutral-500">
        Anexar material para a IA usar como referência (RAG)
      </p>

      <label
        htmlFor="documento-arquivo"
        className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-md border-2 border-dashed border-neutral-300 px-4 py-8 text-center transition hover:border-indigo-400 hover:bg-indigo-50/40"
      >
        <span className="text-sm font-medium text-neutral-700">
          {file ? file.name : 'Clique para escolher um arquivo'}
        </span>
        <span className="text-xs text-neutral-400">
          {EXTENSOES_ACEITAS.join(', ')} · até {TAMANHO_MAXIMO_MB} MB
        </span>
      </label>
      <input
        ref={inputRef}
        id="documento-arquivo"
        type="file"
        accept={EXTENSOES_ACEITAS.join(',')}
        className="sr-only"
        onChange={(e) => aoSelecionarArquivo(e.target.files?.[0] ?? null)}
      />

      {file && (
        <Input
          label="Título do documento:"
          required
          maxLength={255}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
      )}

      {erro && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {erro}
        </p>
      )}

      <Button type="submit" loading={enviando} disabled={!file} className="self-end px-6">
        Enviar
      </Button>
    </form>
  )
}
