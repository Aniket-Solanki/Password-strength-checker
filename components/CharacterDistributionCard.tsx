import type { PasswordAnalysis } from '@/lib/passwordAnalysis'

export function CharacterDistributionCard({ analysis }: { analysis: PasswordAnalysis }) {
  const { distribution, length, poolSize } = analysis
  const rows = [
    { label: 'Lowercase (a-z)', count: distribution.lowercase },
    { label: 'Uppercase (A-Z)', count: distribution.uppercase },
    { label: 'Numbers (0-9)', count: distribution.numbers },
    { label: 'Symbols', count: distribution.symbols },
    { label: 'Spaces', count: distribution.spaces },
  ]
  return (
    <div className="card h-full p-5 sm:p-6">
      <h3 className="card-title">
        Character distribution
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        Character pool in use: <strong className="font-mono text-foreground">{poolSize}</strong> possible
        characters per position. Raw entropy = {length} x log2({poolSize}) ={' '}
        {analysis.rawEntropy.toFixed(1)} bits before pattern deductions.
      </p>
      <ul className="mt-5 space-y-4">
        {rows.map((row) => {
          const percent = length === 0 ? 0 : Math.round((row.count / length) * 100)
          return (
            <li key={row.label}>
              <div className="flex items-baseline justify-between text-sm">
                <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-foreground uppercase">{row.label}</span>
                <span className="font-mono text-muted-foreground">
                  {row.count} ({percent}%)
                </span>
              </div>
              <div
                role="meter"
                aria-label={`${row.label}: ${row.count} of ${length} characters`}
                aria-valuenow={percent}
                aria-valuemin={0}
                aria-valuemax={100}
                className="mt-1.5 h-3 overflow-hidden rounded-none border border-border-strong bg-background"
              >
                <div
                  className="h-full rounded-none bg-accent transition-[width] duration-150"
                  style={{ width: `${percent}%` }}
                />
              </div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
