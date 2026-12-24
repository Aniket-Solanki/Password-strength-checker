interface SectionHeadingProps {
  number: string
  eyebrow: string
  title: string
  intro?: string
}

export function SectionHeading({ number, eyebrow, title, intro }: SectionHeadingProps) {
  return (
    <div className="mb-7 sm:mb-9">
      <div className="flex items-stretch gap-4 border-b-2 border-border-strong pb-5 sm:gap-5">
        <span
          aria-hidden
          className="flex shrink-0 items-center border-2 border-border-strong bg-accent px-3 font-mono text-3xl font-semibold tracking-[-0.03em] text-accent-foreground sm:px-4 sm:text-5xl"
        >
          {number}
        </span>
        <div className="min-w-0 self-center">
          <p className="eyebrow">{eyebrow}</p>
          <h2 className="mt-1.5 font-heading text-3xl leading-[1.02] font-bold tracking-[-0.035em] text-foreground uppercase sm:text-4xl">
            {title}
          </h2>
        </div>
        <p className="data-label ml-auto hidden shrink-0 self-start pt-1 md:block">
          Sec. {number} / 06
        </p>
      </div>
      {intro ? (
        <p className="mt-4 max-w-3xl leading-relaxed text-muted-foreground">{intro}</p>
      ) : null}
    </div>
  )
}
