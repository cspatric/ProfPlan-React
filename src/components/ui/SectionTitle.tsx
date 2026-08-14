type SectionTitleProps = {
  children: string
  /** One line under the title, for what the section is for. */
  hint?: string
}

/**
 * Section heading. Dark and larger than the body, with the hint in grey:
 * the previous indigo made every heading compete with the primary action,
 * and left no difference between a page title and a section inside it.
 */
export function SectionTitle({ children, hint }: SectionTitleProps) {
  return (
    <div>
      <h2 className="text-base font-bold tracking-tight text-neutral-900">{children}</h2>
      {hint && <p className="mt-0.5 text-sm text-neutral-500">{hint}</p>}
    </div>
  )
}
