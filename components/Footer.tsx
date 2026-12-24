import { ArrowUp, KeyRound } from 'lucide-react'

const LINKS = [
  { href: '#check', number: '01', label: 'Check' },
  { href: '#results', number: '02', label: 'Results' },
  { href: '#generate', number: '03', label: 'Generate' },
  { href: '#how-it-works', number: '04', label: 'How scoring works' },
  { href: '#learn', number: '05', label: 'Learn' },
  { href: '#privacy', number: '06', label: 'Privacy & FAQ' },
]

export function Footer() {
  return (
    <footer className="border-t-2 border-border-strong bg-foreground text-background">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12">
        <div className="flex flex-wrap items-start justify-between gap-8">
          <div className="max-w-md">
            <p className="flex items-center gap-3 font-heading text-lg font-bold tracking-[-0.02em] uppercase">
              <span className="flex h-10 w-10 items-center justify-center rounded-none border-2 border-background bg-accent text-accent-foreground">
                <KeyRound className="h-5 w-5" aria-hidden />
              </span>
              Password Strength Checker
            </p>
            <p className="mt-3 text-sm leading-relaxed text-background/75">
              An educational project: entropy, pattern detection and crack-time
              estimates with stated assumptions. Analysis is local — passwords
              never leave your device. Estimates are guidance, not guarantees.
            </p>
          </div>
          <nav aria-label="Footer sections">
            <ul className="border-2 border-background/40">
              {LINKS.map((link) => (
                <li key={link.href} className="border-b border-background/25 last:border-b-0">
                  <a
                    href={link.href}
                    className="flex items-baseline gap-3 px-4 py-2 font-mono text-[11px] font-semibold tracking-[0.16em] uppercase transition-colors duration-150 hover:bg-accent hover:text-accent-foreground"
                  >
                    <span>{link.number}</span>
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="mt-9 flex flex-wrap items-center justify-between gap-4 border-t-2 border-background/40 pt-6">
          <p className="font-mono text-[11px] font-semibold tracking-[0.16em] uppercase">
            Long / random / unique — plus two-factor authentication.
          </p>
          <a
            href="#top"
            className="btn-rect border-2 border-background px-5 py-2.5 text-background hover:bg-accent hover:text-accent-foreground"
          >
            Back to top
            <ArrowUp className="h-4 w-4" aria-hidden />
          </a>
        </div>
      </div>
    </footer>
  )
}
