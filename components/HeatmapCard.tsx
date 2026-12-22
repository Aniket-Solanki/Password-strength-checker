import type { PasswordAnalysis } from '@/lib/passwordAnalysis'

const CELL_STYLES = {
  normal: 'bg-surface text-foreground border-border',
  repeated: 'bg-warning-surface text-warning border-warning/40',
  pattern: 'bg-danger-surface text-danger border-danger/40',
} as const

interface HeatmapCardProps {
  analysis: PasswordAnalysis
  /** Characters are only shown when the input itself is set to visible. */
  visible: boolean
}

export function HeatmapCard({ analysis, visible }: HeatmapCardProps) {
  return (
    <div className="card h-full p-5 sm:p-6">
      <h3 className="card-title">Character map</h3>
      <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
        Each box is one character. Colour shows whether it is part of a
        detected pattern or repeats elsewhere.
        {visible ? '' : ' Characters stay hidden while the input is hidden.'}
      </p>
      <div className="mt-4 flex flex-wrap gap-1" aria-label="Per-character pattern map">
        {analysis.heatmap.map((cell, index) => (
          <span
            key={index}
            title={
              cell.state === 'pattern'
                ? 'Part of a detected pattern'
                : cell.state === 'repeated'
                  ? 'This character repeats'
                  : 'No pattern detected here'
            }
            className={`flex h-10 w-9 items-center justify-center rounded-none border-2 font-mono text-sm font-semibold ${CELL_STYLES[cell.state]}`}
          >
            {visible ? (cell.char === ' ' ? '␣' : cell.char) : '•'}
          </span>
        ))}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 font-mono text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
        <li className="flex items-center gap-2">
          <span aria-hidden className="h-3.5 w-3.5 rounded-none border-2 border-danger/60 bg-danger-surface" />
          In a pattern
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="h-3.5 w-3.5 rounded-none border-2 border-warning/60 bg-warning-surface" />
          Repeated character
        </li>
        <li className="flex items-center gap-2">
          <span aria-hidden className="h-3.5 w-3.5 rounded-none border-2 border-border bg-surface" />
          No pattern
        </li>
      </ul>
    </div>
  )
}
