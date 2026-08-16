/**
 * LaTeX delimiters, normalised to the ones the markdown pipeline understands.
 *
 * remark-math reads `$x$` and `$$x$$`. Language models routinely write the
 * other standard pair, `\(x\)` and `\[x\]`, and markdown eats the backslashes
 * as escapes before remark-math ever sees them: a page of equations arrives as
 * "(3x = 12)", which looks like sloppy writing rather than a broken renderer.
 *
 * Fixed here rather than in the prompt, because a prompt is a request and this
 * is a guarantee: the next model, or the next version of this one, will write
 * whichever pair it likes.
 */
export function normalizeLatex(markdown: string): string {
  return (
    markdown
      // Display first: \[ ... \] is the block form, and doing it after the
      // inline rule would leave a stray pair behind.
      .replace(/\\\[([\s\S]+?)\\\]/g, (_, body) => `$$${body.trim()}$$`)
      .replace(/\\\(([\s\S]+?)\\\)/g, (_, body) => `$${body.trim()}$`)
  )
}
