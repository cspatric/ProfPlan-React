import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Textarea } from '@/components/ui/Textarea'
import { SubjectCard } from '@/features/subjects/components/SubjectCard'
import { subjectsApi } from '@/features/subjects/api'
import { mensagemDeErro } from '@/lib/mensagem-de-erro'

export function NovaMateriaPage() {
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [knowledgeArea, setKnowledgeArea] = useState('')
  const [description, setDescription] = useState('')
  const [erro, setErro] = useState<string | null>(null)
  const [enviando, setEnviando] = useState(false)

  async function aoEnviar(evento: FormEvent) {
    evento.preventDefault()
    setErro(null)
    setEnviando(true)

    try {
      const subject = await subjectsApi.createSubject({
        name,
        description: description || undefined,
        knowledge_area: knowledgeArea || undefined,
      })
      navigate(`/subjects/${subject.id}`)
    } catch (e) {
      setErro(mensagemDeErro(e))
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div>
      <h1 className="text-lg font-bold text-indigo-500">Criar Matéria</h1>

      <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_320px]">
        <form
          onSubmit={aoEnviar}
          className="flex flex-col gap-4 rounded-lg bg-white p-5 shadow-sm"
          noValidate
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Nome da matéria:"
              required
              maxLength={255}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <Input
              label="Área de conhecimento:"
              placeholder="Ex.: STEM"
              maxLength={255}
              value={knowledgeArea}
              onChange={(e) => setKnowledgeArea(e.target.value)}
            />
          </div>

          <Textarea
            label="Descrição:"
            rows={5}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          {erro && (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {erro}
            </p>
          )}

          <Button
            type="submit"
            loading={enviando}
            disabled={!name.trim()}
            className="self-end px-6"
          >
            Criar Matéria
          </Button>
        </form>

        {/* Previa: como a materia vai aparecer em "My Subjects" */}
        <aside>
          <p className="mb-2 text-xs font-medium text-neutral-500">Prévia</p>
          <SubjectCard
            subject={{
              id: 'previa',
              name: name || 'Nome da matéria',
              description: description || knowledgeArea || 'Descrição da matéria',
              knowledgeArea: knowledgeArea || null,
            }}
          />
        </aside>
      </div>
    </div>
  )
}
