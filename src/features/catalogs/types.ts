/**
 * The icon and colour catalogues (backend: /icons and /colors).
 *
 * They are global and seeded, not per user: a teacher picks from them, nobody
 * creates entries from the app (the write endpoints are admin only).
 */

export type SubjectIcon = {
  id: string
  name: string
  /** Relative to the API's /static mount, e.g. "icons/mathematics.svg". */
  filePath: string
}

export type SubjectColor = {
  id: string
  name: string
  /** "#B4F8C8". */
  hex: string
}

/** Where the API serves the bundled icon files from. */
export const iconUrl = (filePath: string) => `/static/${filePath}`

export type CatalogsApi = {
  listIcons: () => Promise<SubjectIcon[]>
  listColors: () => Promise<SubjectColor[]>
}
