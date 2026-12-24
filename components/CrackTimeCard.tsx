import type { PasswordAnalysis } from '@/lib/passwordAnalysis'

export function CrackTimeCard({ analysis }: { analysis: PasswordAnalysis }) {
  return (
    <div className="card p-5 sm:p-6">
      <h3 className="card-title">
        Estimated time to crack
      </h3>
      <p className="mt-1 max-w-3xl text-sm leading-relaxed text-muted-foreground">
        Assumes the attacker must try half the space on average
        (2<sup>{Math.max(0, Math.round(analysis.effectiveEntropy) - 1)}</sup> guesses
        at {analysis.effectiveEntropy.toFixed(0)} effective bits). The speeds below
        are stated assumptions, not guarantees — the offline rows are why length
        matters even when a website has login lockouts.
      </p>
      <div
        className="mt-5 overflow-x-auto border-2 border-border-strong"
        tabIndex={0}
        aria-label="Crack-time estimates table (scrollable)"
      >
        <table className="w-full min-w-[560px] border-collapse text-left text-sm">
          <thead>
            <tr className="border-b-2 border-border-strong bg-foreground text-background">
              <th scope="col" className="px-4 py-3 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase">Attacker</th>
              <th scope="col" className="px-4 py-3 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase">Assumed speed</th>
              <th scope="col" className="px-4 py-3 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase">Average time</th>
            </tr>
          </thead>
          <tbody>
            {analysis.crackTimes.map((scenario) => (
              <tr key={scenario.id} className="border-b border-border transition-colors duration-150 last:border-0 hover:bg-surface">
                <th scope="row" className="px-4 py-3 align-top font-medium text-foreground">
                  {scenario.label}
                  <span className="block text-xs font-normal text-muted-foreground">
                    {scenario.assumption}
                  </span>
                </th>
                <td className="px-4 py-3 align-top font-mono whitespace-nowrap text-muted-foreground">
                  {scenario.guessesPerSecond < 1
                    ? '100 / hour'
                    : `${scenario.guessesPerSecond.toLocaleString('en-IN')} / sec`}
                </td>
                <td className="px-4 py-3 align-top font-mono text-base font-semibold whitespace-nowrap text-accent-strong">
                  {scenario.display}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
