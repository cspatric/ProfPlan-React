/**
 * The kinds of item a plan can contain.
 *
 * Mirrors `generation/domain/item_kinds.py`, values included: the backend
 * validates against exactly these strings, so a label typed differently here
 * would be rejected on the way in.
 */
export type ItemKind =
  | 'content'
  | 'reading'
  | 'exercises'
  | 'activity'
  | 'lab'
  | 'project'
  | 'seminar'
  | 'assignment'
  | 'quiz'
  | 'exam'
  | 'bibliography'

export type ItemKindOption = {
  value: ItemKind
  label: string
  hint: string
  /** Produces a mark. Same set as GRADED_KINDS on the backend. */
  graded: boolean
}

export const ITEM_KINDS: ItemKindOption[] = [
  {
    value: 'content',
    label: 'Lesson content',
    hint: 'The material to teach in class',
    graded: false,
  },
  { value: 'reading', label: 'Reading', hint: 'Text to read before or after', graded: false },
  {
    value: 'exercises',
    label: 'Exercise list',
    hint: 'Practice questions with answers',
    graded: false,
  },
  {
    value: 'activity',
    label: 'Activity',
    hint: 'Something the class does in the lesson',
    graded: false,
  },
  { value: 'lab', label: 'Lab', hint: 'Hands-on, needs equipment', graded: false },
  { value: 'project', label: 'Project', hint: 'Longer piece of work, marked', graded: true },
  { value: 'seminar', label: 'Seminar', hint: 'Student presentation, marked', graded: true },
  { value: 'assignment', label: 'Assignment', hint: 'Handed in and marked', graded: true },
  { value: 'quiz', label: 'Quiz', hint: 'Short assessment', graded: true },
  { value: 'exam', label: 'Exam', hint: 'Full written assessment', graded: true },
  {
    value: 'bibliography',
    label: 'Bibliography',
    hint: 'Sources for the module',
    graded: false,
  },
]

/**
 * Which kind each "how many" field counts, keyed by the form field name.
 *
 * The form checks a count against the ticked kinds, and the payload sends the
 * count under its snake_case name; both read this, so the pairing lives in one
 * place instead of being spelled out at each site.
 */
export const COUNTED_KINDS = {
  activityCount: 'activity',
  examCount: 'exam',
  assignmentCount: 'assignment',
} as const satisfies Record<string, ItemKind>
