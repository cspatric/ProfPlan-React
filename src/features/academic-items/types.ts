/** Academic item (material/activity/evaluation) of a module (backend: /academic-items route). */
export type AcademicItem = {
  id: string
  moduleId: string
  title: string
  description: string | null
  /** Date the item starts on (metadata.starts_at). May not be set. */
  startsAt: string | null
  /** Date the item ends on (metadata.ends_at). May not be set. */
  endsAt: string | null
  /** Marks a graded evaluation vs a regular activity (metadata.is_graded). */
  isGraded: boolean
  /** Generated material body (content.markdown), shown as the item's "post". */
  content: string | null
  /**
   * Where the worker got to on this item, or null when it was not generated
   * by the AI at all. It is what tells "still in the queue" apart from
   * "generation failed": both arrive with no content, and only one is worth
   * waiting for.
   */
  generationStatus: 'pending' | 'processing' | 'completed' | 'failed' | null
}

/** A passage the AI was given before it wrote an activity. */
export type ItemSource = {
  /** 1-based, and the number the prompt used, so "[2]" in the text is rank 2. */
  rank: number
  documentId: string | null
  /** Null when the document has since been deleted; the passage still stands. */
  documentTitle: string | null
  /** Heading breadcrumb, e.g. "Chapter 2 > Gradient Descent". */
  section: string | null
  excerpt: string
  /** Cosine similarity to the request, 1 being identical. */
  similarity: number | null
}

/**
 * An illustration the AI asked for and the backend resolved.
 *
 * The model never picks a picture: it describes one, and the backend searches a
 * free-licence archive, checks the licence and stores the file. Which is why
 * the credit below is not optional decoration — it is the condition under which
 * the image may be shown at all, so it renders with the figure or not at all.
 */
export type ItemFigure = {
  id: string
  /**
   * The `src` as it appears inside the item's markdown. That is how an `<img>`
   * in the body is matched to this figure, since the markdown carries a storage
   * path rather than a URL.
   */
  path: string
  /** Where to GET the bytes. Same origin, and cookie-authenticated. */
  url: string
  alt: string
  /** What to show under the image; already includes the credit line. */
  caption: string | null
  /** The archive page where the credit can be verified. */
  sourceUrl: string | null
  licence: string
  width: number | null
  height: number | null
}

/** Contract that any academic-items adapter must fulfill. */
export type AcademicItemsApi = {
  listByModule: (moduleId: string) => Promise<AcademicItem[]>
  getById: (itemId: string) => Promise<AcademicItem>
  /**
   * What the activity was written from. An empty array is a real answer: the
   * activity was written with no document behind it.
   */
  sources: (itemId: string) => Promise<ItemSource[]>
  /**
   * The illustrations of an item. An empty array is the common answer:
   * most activities have no figure, and the ones that do got it because
   * the model asked for it.
   */
  figures: (itemId: string) => Promise<ItemFigure[]>
}
