import ReactMarkdown from 'react-markdown'
import rehypeKatex from 'rehype-katex'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import 'katex/dist/katex.min.css'
import type { ItemFigure } from '@/features/academic-items/types'
import { normalizeLatex } from '@/lib/latex'

/**
 * The AI writes Markdown, so the app has to read Markdown.
 *
 * It came back with headings, GFM tables and LaTeX (`$x_{i,j}$`), and the page
 * used to print all of it as preformatted text: the tables arrived as rows of
 * pipes and the formulas as dollar signs. That is not a styling problem, it is
 * the material being unreadable.
 *
 * The element styles are written out here rather than pulled from a typography
 * plugin: there are a dozen of them, they have to match the rest of the app's
 * tokens, and a plugin would be a second source of truth for the same look.
 *
 * Images are a special case, and `figures` is why. The AI does not choose a
 * picture, it describes one, and the backend resolves that description against
 * a free-licence archive. So the markdown carries a storage path, not a URL,
 * and the licence and author come back separately — matched up here, by path.
 * An image whose figure is unknown is dropped rather than requested: a bare
 * storage path would 404 against this origin, and a picture shown without its
 * credit is a licence not honoured.
 */
export default function MarkdownRenderer({
  children,
  figures = [],
}: {
  children: string
  figures?: ItemFigure[]
}) {
  const byPath = new Map(figures.map((figure) => [figure.path, figure]))

  return (
    <div className="text-sm leading-relaxed text-neutral-700">
      <ReactMarkdown
        remarkPlugins={[remarkGfm, remarkMath]}
        rehypePlugins={[rehypeKatex]}
        components={{
          h1: ({ children }) => (
            <h1 className="mt-6 mb-3 text-xl font-bold text-neutral-900 first:mt-0">
              {children}
            </h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-6 mb-2 text-base font-bold text-neutral-900 first:mt-0">
              {children}
            </h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-5 mb-2 text-sm font-bold text-neutral-800 first:mt-0">
              {children}
            </h3>
          ),
          p: ({ children }) => <p className="my-3 first:mt-0 last:mb-0">{children}</p>,
          ul: ({ children }) => (
            <ul className="my-3 flex list-disc flex-col gap-1.5 pl-5">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="my-3 flex list-decimal flex-col gap-1.5 pl-5">{children}</ol>
          ),
          li: ({ children }) => <li className="pl-1">{children}</li>,
          strong: ({ children }) => (
            <strong className="font-semibold text-neutral-900">{children}</strong>
          ),
          a: ({ children, href }) => (
            <a
              href={href}
              target="_blank"
              rel="noreferrer noopener"
              className="text-brand-600 underline underline-offset-2"
            >
              {children}
            </a>
          ),
          blockquote: ({ children }) => (
            <blockquote className="border-brand-200 my-4 border-l-2 pl-4 text-neutral-600">
              {children}
            </blockquote>
          ),
          hr: () => <hr className="my-6 border-neutral-200" />,
          img: ({ src, alt }) => {
            const figure = typeof src === 'string' ? byPath.get(src) : undefined
            if (!figure) return null
            return (
              <figure className="my-5 flex flex-col items-center gap-2">
                <img
                  src={figure.url}
                  alt={alt || figure.alt}
                  width={figure.width ?? undefined}
                  height={figure.height ?? undefined}
                  // The intrinsic size is sent so the space is reserved before
                  // the bytes arrive: without it the text under a figure jumps
                  // down as each one loads, which is worst on the page a
                  // teacher is reading.
                  loading="lazy"
                  // The white plate stays white in dark mode, on purpose. Most
                  // of the diagrams worth having are line art on a transparent
                  // background — a labelled neuron is black strokes and black
                  // text — and on a dark surface that is an invisible figure.
                  // A light plate behind it is what makes it legible in both
                  // themes; the ring keeps it from floating.
                  className="rounded-control max-h-96 w-auto max-w-full bg-white ring-1 ring-neutral-200"
                />
                {figure.caption && (
                  <figcaption className="max-w-prose text-center text-xs text-neutral-500">
                    {figure.sourceUrl ? (
                      <a
                        href={figure.sourceUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="underline underline-offset-2 hover:text-neutral-700"
                      >
                        {figure.caption}
                      </a>
                    ) : (
                      figure.caption
                    )}
                  </figcaption>
                )}
              </figure>
            )
          },
          code: ({ className, children }) => {
            // A fenced block arrives with a language class; inline code does
            // not, and the two want opposite treatments.
            const block = Boolean(className)
            return block ? (
              <code className="block font-mono text-xs">{children}</code>
            ) : (
              <code className="rounded bg-neutral-100 px-1.5 py-0.5 font-mono text-[0.85em] text-neutral-800">
                {children}
              </code>
            )
          },
          pre: ({ children }) => (
            <pre className="rounded-control my-4 overflow-x-auto bg-neutral-900 p-4 text-neutral-100">
              {children}
            </pre>
          ),
          // A generated table can be wider than the column. It scrolls inside
          // its own box so the page itself never scrolls sideways.
          table: ({ children }) => (
            <div className="rounded-control my-4 overflow-x-auto ring-1 ring-neutral-200">
              <table className="w-full border-collapse text-left text-xs">{children}</table>
            </div>
          ),
          thead: ({ children }) => <thead className="bg-surface-muted">{children}</thead>,
          th: ({ children }) => (
            <th className="border-b border-neutral-200 px-3 py-2 font-semibold text-neutral-800">
              {children}
            </th>
          ),
          td: ({ children }) => (
            <td className="border-b border-neutral-100 px-3 py-2 align-top">{children}</td>
          ),
        }}
      >
        {normalizeLatex(children)}
      </ReactMarkdown>
    </div>
  )
}
