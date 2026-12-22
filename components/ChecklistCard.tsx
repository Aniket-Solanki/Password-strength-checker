import { Check, X } from 'lucide-react'
import type { PasswordAnalysis } from '@/lib/passwordAnalysis'

export function ChecklistCard({ analysis }: { analysis: PasswordAnalysis }) {
  const met = analysis.checklist.filter((item) => item.met).length
  return (
    <div className="card h-full p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="card-title">Checklist</h3>
        <p className="border-2 border-border-strong bg-accent px-2.5 py-1 font-mono text-sm font-semibold text-accent-foreground">
          {met} / {analysis.checklist.length}
        </p>
      </div>
      <ul className="mt-4 divide-y divide-border">
        {analysis.checklist.map((item) => (
          <li key={item.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
            <span
              aria-hidden
              className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-none border-2 ${
                item.met
                  ? 'border-border-strong bg-accent text-accent-foreground'
                  : 'border-danger bg-danger-surface text-danger'
              }`}
            >
              {item.met ? <Check className="h-3.5 w-3.5" /> : <X className="h-3.5 w-3.5" />}
            </span>
            <span>
              <span className={`font-medium ${item.met ? 'text-foreground' : 'text-muted-foreground'}`}>
                {item.label}
                <span className="sr-only">{item.met ? ' (met)' : ' (not met)'}</span>
              </span>
              <span className="block text-sm text-muted-foreground">{item.hint}</span>
            </span>
          </li>
        ))}
      </ul>
      <p className="mt-5 border-t-2 border-border pt-4 text-sm leading-relaxed text-muted-foreground">
        A checklist is guidance, not a law: a long passphrase can be strong
        without a symbol, and a short password can tick every box and still be
        weak. Length, randomness and uniqueness matter most.
      </p>
    </div>
  )
}
