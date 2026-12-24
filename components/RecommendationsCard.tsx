import type { PasswordAnalysis } from '@/lib/passwordAnalysis'

export function RecommendationsCard({ analysis }: { analysis: PasswordAnalysis }) {
  return (
    <div className="card p-5 sm:p-6">
      <h3 className="card-title">
        What to do next, in order
      </h3>
      <ol className="mt-5 divide-y divide-border">
        {analysis.recommendations.map((recommendation) => (
          <li key={recommendation.priority} className="flex items-start gap-4 py-4 first:pt-0 last:pb-0">
            <span
              aria-hidden
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-none border-2 border-border-strong bg-accent font-mono text-sm font-semibold text-accent-foreground"
            >
              {recommendation.priority}
            </span>
            <span>
              <span className="font-heading font-bold tracking-[-0.01em] text-foreground uppercase">{recommendation.title}</span>
              <span className="block leading-relaxed text-muted-foreground">
                {recommendation.detail}
              </span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
