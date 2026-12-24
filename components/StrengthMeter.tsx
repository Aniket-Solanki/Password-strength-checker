import type { PasswordAnalysis, StrengthLevel } from '@/lib/passwordAnalysis'

const BAR_COLORS: Record<StrengthLevel, string> = {
  'very-weak': 'bg-danger',
  weak: 'bg-danger',
  fair: 'bg-warning',
  good: 'bg-accent',
  strong: 'bg-accent',
  excellent: 'bg-accent',
}

const TEXT_COLORS: Record<StrengthLevel, string> = {
  'very-weak': 'text-danger',
  weak: 'text-danger',
  fair: 'text-warning',
  good: 'text-accent-strong',
  strong: 'text-accent-strong',
  excellent: 'text-accent-strong',
}

export function StrengthMeter({ analysis }: { analysis: PasswordAnalysis }) {
  return (
    <div className="card h-full p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="card-title">Strength</h3>
          <p className={`mt-1 font-heading text-3xl font-bold tracking-[-0.02em] uppercase ${TEXT_COLORS[analysis.strength]}`}>
            {analysis.strengthLabel}
          </p>
        </div>
        <p className="border-2 border-border-strong bg-surface px-3 py-1.5 text-right">
          <span className="font-mono text-4xl font-semibold tracking-[-0.03em] text-foreground">{analysis.score}</span>
          <span className="font-mono text-sm text-muted-foreground"> / 100</span>
        </p>
      </div>
      <div
        role="meter"
        aria-label="Password strength score"
        aria-valuenow={analysis.score}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuetext={`${analysis.score} out of 100, ${analysis.strengthLabel}`}
        className="mt-4 h-4 overflow-hidden rounded-none border-2 border-border-strong bg-background"
      >
        <div
          className={`h-full rounded-none transition-[width] duration-150 ${BAR_COLORS[analysis.strength]}`}
          style={{ width: `${Math.max(analysis.score, 2)}%` }}
        />
      </div>
      <p className="mt-4 leading-relaxed text-muted-foreground">{analysis.verdict}</p>
      <dl className="mt-6 grid grid-cols-3 divide-x-2 divide-border border-2 border-border text-center">
        <div className="px-2 py-3.5">
          <dd className="font-mono text-2xl font-semibold text-foreground">
            {analysis.effectiveEntropy.toFixed(0)}
          </dd>
          <dt className="data-label mt-1 tracking-[0.1em]">
            Effective bits
          </dt>
        </div>
        <div className="px-2 py-3.5">
          <dd className="font-mono text-2xl font-semibold text-foreground">
            {analysis.rawEntropy.toFixed(0)}
          </dd>
          <dt className="data-label mt-1 tracking-[0.1em]">
            Raw bits
          </dt>
        </div>
        <div className="px-2 py-3.5">
          <dd className="font-mono text-2xl font-semibold text-foreground">
            {analysis.uniqueCharacters}
          </dd>
          <dt className="data-label mt-1 tracking-[0.1em]">
            Unique chars
          </dt>
        </div>
      </dl>
      {analysis.deductions.length > 0 ? (
        <div className="mt-6 border-t-2 border-border pt-5">
          <h4 className="data-label text-foreground">Why points were deducted</h4>
          <ul className="mt-3 divide-y divide-border">
            {analysis.deductions.map((deduction, index) => (
              <li key={`${deduction.label}-${index}`} className="flex items-start justify-between gap-4 py-2.5 text-sm first:pt-0 last:pb-0">
                <span className="text-muted-foreground">
                  <span className="font-medium text-foreground">{deduction.label}.</span>{' '}
                  {deduction.detail}
                </span>
                <span className="shrink-0 font-mono font-semibold text-danger">
                  −{deduction.bits.toFixed(0)} bits
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-6 border-t-2 border-border pt-5 text-sm text-muted-foreground">
          No deductions: no common password, dictionary word, keyboard walk,
          sequence, repeat or date was detected.
        </p>
      )}
    </div>
  )
}
