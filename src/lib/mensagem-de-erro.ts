/** Converte qualquer valor lancado em uma mensagem exibivel ao usuario. */
export function mensagemDeErro(erro: unknown): string {
  if (erro instanceof Error && erro.message) return erro.message
  return 'Nao foi possivel completar a operacao. Tente novamente.'
}
