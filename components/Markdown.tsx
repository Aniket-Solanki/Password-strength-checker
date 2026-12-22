import type { ReactNode } from 'react'

// Minimal, safe markdown renderer: bold, inline code, internal/https links,
// bullet and numbered lists, paragraphs. It builds React elements only —
// raw HTML in a message is shown as text, never executed.

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const nodes: ReactNode[] = []
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\))/g
  let lastIndex = 0
  let match: RegExpExecArray | null
  let i = 0
  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) nodes.push(text.slice(lastIndex, match.index))
    const token = match[0]
    const key = `${keyPrefix}-${i++}`
    if (token.startsWith('**')) {
      nodes.push(
        <strong key={key} className="font-semibold text-foreground">
          {token.slice(2, -2)}
        </strong>,
      )
    } else if (token.startsWith('`')) {
      nodes.push(
        <code key={key} className="rounded-none border border-border bg-surface px-1.5 py-0.5 font-mono text-[0.85em] text-foreground">
          {token.slice(1, -1)}
        </code>,
      )
    } else {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
      const href = linkMatch?.[2] ?? ''
      const label = linkMatch?.[1] ?? token
      if (href.startsWith('#') || href.startsWith('https://')) {
        nodes.push(
          <a
            key={key}
            href={href}
            {...(href.startsWith('https://')
              ? { target: '_blank', rel: 'noopener noreferrer' }
              : {})}
            className="font-semibold text-accent-strong underline decoration-2 underline-offset-2 hover:text-foreground"
          >
            {label}
          </a>,
        )
      } else {
        nodes.push(label)
      }
    }
    lastIndex = match.index + token.length
  }
  if (lastIndex < text.length) nodes.push(text.slice(lastIndex))
  return nodes
}

export function Markdown({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/)
  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-muted-foreground">
      {blocks.map((block, blockIndex) => {
        const lines = block.split('\n').filter((line) => line.trim().length > 0)
        const isBulletList = lines.every((line) => /^\s*[-*]\s+/.test(line))
        const isNumberedList = lines.every((line) => /^\s*\d+\.\s+/.test(line))
        if (isBulletList) {
          return (
            <ul key={blockIndex} className="list-disc space-y-1.5 pl-5">
              {lines.map((line, i) => (
                <li key={i}>{renderInline(line.replace(/^\s*[-*]\s+/, ''), `b${blockIndex}-${i}`)}</li>
              ))}
            </ul>
          )
        }
        if (isNumberedList) {
          return (
            <ol key={blockIndex} className="list-decimal space-y-1.5 pl-5">
              {lines.map((line, i) => (
                <li key={i}>{renderInline(line.replace(/^\s*\d+\.\s+/, ''), `n${blockIndex}-${i}`)}</li>
              ))}
            </ol>
          )
        }
        return (
          <p key={blockIndex}>
            {lines.map((line, i) => (
              <span key={i}>
                {i > 0 ? <br /> : null}
                {renderInline(line, `p${blockIndex}-${i}`)}
              </span>
            ))}
          </p>
        )
      })}
    </div>
  )
}
