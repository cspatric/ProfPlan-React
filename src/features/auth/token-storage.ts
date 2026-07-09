const CHAVE_TOKEN = 'auth:token'

/**
 * O token vive no localStorage por simplicidade. Se o backend passar a
 * emitir cookie httpOnly, este modulo e o unico ponto a mudar.
 */
export const tokenStorage = {
  get(): string | null {
    try {
      return localStorage.getItem(CHAVE_TOKEN)
    } catch {
      return null
    }
  },

  set(token: string) {
    localStorage.setItem(CHAVE_TOKEN, token)
  },

  clear() {
    localStorage.removeItem(CHAVE_TOKEN)
  },
}
