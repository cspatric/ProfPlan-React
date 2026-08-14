import type { CatalogsApi } from './types'

/** Static data for developing without a backend. Enabled by VITE_AUTH_MOCK=true. */

const delay = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms))

export const mockCatalogsApi: CatalogsApi = {
  async listIcons() {
    await delay()
    return [
      { id: 'i1', name: 'Mathematics', filePath: 'icons/mathematics.svg' },
      { id: 'i2', name: 'Biology', filePath: 'icons/biology.svg' },
      { id: 'i3', name: 'History', filePath: 'icons/history.svg' },
    ]
  },

  async listColors() {
    await delay()
    return [
      { id: 'c1', name: 'Pastel Mint', hex: '#A0E7E5' },
      { id: 'c2', name: 'Pastel Pink', hex: '#FFD1DC' },
      { id: 'c3', name: 'Pastel Sky Blue', hex: '#AEE2FF' },
    ]
  },
}
