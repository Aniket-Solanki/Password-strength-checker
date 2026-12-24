'use client'

import { useSyncExternalStore } from 'react'
import { KeyRound, Moon, Sun } from 'lucide-react'

const LINKS = [
  { href: '#check', number: '01', label: 'Check' },
  { href: '#results', number: '02', label: 'Results' },
  { href: '#generate', number: '03', label: 'Generate' },
  { href: '#how-it-works', number: '04', label: 'Scoring' },
  { href: '#learn', number: '05', label: 'Learn' },
  { href: '#privacy', number: '06', label: 'Privacy' },
]

function subscribeToTheme(onChange: () => void) {
  const observer = new MutationObserver(onChange)
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['class'],
  })
  return () => observer.disconnect()
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(
    subscribeToTheme,
    () => document.documentElement.classList.contains('dark'),
    () => false,
  )

  const toggle = () => {
    const next = !document.documentElement.classList.contains('dark')
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('password-checker-theme', next ? 'dark' : 'light')
    } catch {
      // storage unavailable (private mode): theme still applies this session
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={dark}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      className="inline-flex shrink-0 items-center gap-2 rounded-none border-2 border-border-strong bg-accent px-3.5 py-2 font-mono text-[11px] font-semibold tracking-[0.16em] text-accent-foreground uppercase transition-colors duration-150 hover:bg-foreground hover:text-background"
    >
      {dark ? <Sun className="h-4 w-4" aria-hidden /> : <Moon className="h-4 w-4" aria-hidden />}
      {dark ? 'Light' : 'Dark'}
    </button>
  )
}

export function Navbar() {
  return (
    <header className="sticky top-0 z-40 border-b-2 border-border-strong bg-background">
      <div className="mx-auto flex max-w-7xl items-stretch justify-between gap-3 px-4 sm:px-6">
        <a
          href="#top"
          className="flex items-center gap-3 py-2.5 text-foreground"
          aria-label="Password Strength Checker — back to top"
        >
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-none border-2 border-border-strong bg-accent text-accent-foreground">
            <KeyRound className="h-5 w-5" aria-hidden />
          </span>
          <span className="leading-none">
            <span className="block font-heading text-base font-bold tracking-[-0.02em] uppercase sm:text-lg">
              Password Checker
            </span>
            <span className="mt-1 hidden font-mono text-[10px] font-semibold tracking-[0.22em] text-muted-foreground uppercase sm:block">
              Local instrument / no upload
            </span>
          </span>
        </a>
        <nav aria-label="Sections" className="hidden items-stretch lg:flex">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="flex flex-col justify-center border-l border-border px-4 font-mono text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase transition-colors duration-150 last:border-r hover:bg-foreground hover:text-background"
            >
              <span className="text-accent-strong">{link.number}</span>
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center">
          <ThemeToggle />
        </div>
      </div>
      <nav
        aria-label="Sections"
        className="flex overflow-x-auto border-t border-border lg:hidden"
      >
        {LINKS.map((link) => (
          <a
            key={link.href}
            href={link.href}
            className="shrink-0 border-r border-border px-3.5 py-2 font-mono text-[11px] font-semibold tracking-[0.14em] whitespace-nowrap text-muted-foreground uppercase transition-colors duration-150 hover:bg-foreground hover:text-background"
          >
            <span className="text-accent-strong">{link.number}</span> {link.label}
          </a>
        ))}
      </nav>
    </header>
  )
}
