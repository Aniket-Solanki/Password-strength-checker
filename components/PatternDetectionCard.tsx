import { ShieldCheck } from 'lucide-react'
import type { PasswordAnalysis, PatternType } from '@/lib/passwordAnalysis'

const TYPE_LABELS: Record<PatternType, string> = {
  common: 'Common password',
  dictionary: 'Dictionary word',
  keyboard: 'Keyboard walk',
  sequence: 'Sequence',
  repeat: 'Repeat',
  date: 'Date / year',
  leet: 'Leetspeak word',
}

const SEVERITY_STYLES = {
  high: 'bg-danger-surface text-danger',
  medium: 'bg-warning-surface text-warning',
  low: 'bg-surface text-muted-foreground',
} as const

export function PatternDetectionCard({ analysis }: { analysis: PasswordAnalysis }) {
  return (
    <div className="card h-full p-5 sm:p-6">
      <h3 className="card-title">Patterns found</h3>
      {analysis.patterns.length === 0 ? (
        <p className="mt-4 flex items-start gap-2.5 leading-relaxed text-muted-foreground">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-accent-strong" aria-hidden />
          No common password, dictionary word, keyboard walk, sequence, repeat
          or date detected. That does not prove the password is unique or
          unleaked — only that it has no obvious pattern.
        </p>
      ) : (
        <ul className="mt-4 space-y-2.5">
          {analysis.patterns.map((pattern, index) => (
            <li
              key={`${pattern.type}-${pattern.start}-${index}`}
              className="rounded-none border-2 border-border-strong bg-background p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-none border-2 border-border-strong bg-foreground px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.12em] text-background uppercase">
                  {TYPE_LABELS[pattern.type]}
                </span>
                <code className="rounded-none border border-border bg-surface px-2 py-1 font-mono text-sm font-semibold break-all text-foreground">
                  {pattern.match}
                </code>
                <span
                  className={`rounded-none border-2 border-current px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.12em] uppercase ${SEVERITY_STYLES[pattern.severity]}`}
                >
                  {pattern.severity} risk
                </span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{pattern.detail}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
