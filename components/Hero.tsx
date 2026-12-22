import { ArrowDown, ArrowRight, ShieldCheck } from 'lucide-react'
import { COMMON_PASSWORDS } from '@/lib/commonPasswords'

const FACTS = [
  { value: '0', label: 'Passwords sent anywhere' },
  { value: String(COMMON_PASSWORDS.length), label: 'Common passwords checked on-device' },
  { value: '4', label: 'Attacker scenarios modelled' },
]

const SPEC = [
  { label: 'Mode', value: 'Local only' },
  { label: 'Data sent', value: '0 bytes' },
  { label: 'Output', value: 'Entropy / patterns / crack time' },
  { label: 'Sections', value: '01 — 06' },
]

export function Hero() {
  return (
    <section id="top" className="border-b-2 border-border-strong">
      <div className="mx-auto max-w-7xl border-x border-border px-4 pt-8 pb-10 sm:px-6 sm:pt-12 sm:pb-14">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-y-2 border-border-strong py-2.5">
          <p className="eyebrow animate-rise-in">Password Strength Checker</p>
          <p className="data-label ml-auto hidden sm:block">Est. reading: entropy, not vibes</p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            <h1 className="animate-rise-in font-heading text-5xl leading-[0.98] font-bold tracking-[-0.04em] text-foreground uppercase sm:text-6xl lg:text-7xl xl:text-8xl">
              How strong is your password,{' '}
              <span className="box-decoration-clone bg-accent px-2 text-accent-foreground">
                really?
              </span>
            </h1>
            <p className="animate-rise-in mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
              Entropy, pattern detection and honest crack-time estimates —
              calculated entirely in your browser. Nothing you type is sent,
              logged or stored. Then generate a better one and learn how to
              keep accounts safe.
            </p>
            <div className="animate-rise-in mt-7 flex flex-wrap gap-2.5">
              <a href="#check" className="btn-rect btn-rect-primary px-6 py-3.5">
                01 / Check a password
                <ArrowDown className="h-4 w-4" aria-hidden />
              </a>
              <a href="#generate" className="btn-rect btn-rect-outline px-6 py-3.5">
                03 / Generate one
                <ArrowRight className="h-4 w-4" aria-hidden />
              </a>
            </div>
            <p className="mt-6 flex max-w-2xl items-start gap-2.5 border-l-4 border-accent pl-3.5 text-sm leading-relaxed text-muted-foreground">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent-strong" aria-hidden />
              Good habit: only type a real password into the site it belongs
              to. Here, try the example passwords or a generated one — the
              checker never needs your real password to teach you what strong
              looks like.
            </p>
          </div>

          <aside
            aria-label="Instrument specification"
            className="h-fit border-2 border-border-strong bg-card lg:col-span-4"
          >
            <p className="border-b-2 border-border-strong bg-foreground px-4 py-2.5 font-mono text-[11px] font-semibold tracking-[0.2em] text-background uppercase">
              Spec sheet
            </p>
            <dl>
              {SPEC.map((row) => (
                <div
                  key={row.label}
                  className="flex items-baseline justify-between gap-4 border-b border-border px-4 py-3 last:border-b-0"
                >
                  <dt className="data-label">{row.label}</dt>
                  <dd className="text-right font-mono text-sm font-semibold text-foreground">
                    {row.value}
                  </dd>
                </div>
              ))}
            </dl>
          </aside>
        </div>

        <dl className="mt-10 grid grid-cols-1 border-2 border-border-strong bg-card sm:grid-cols-3">
          {FACTS.map((fact, index) => (
            <div
              key={fact.label}
              className={`flex flex-col px-5 py-4 ${index > 0 ? 'border-t border-border sm:border-t-0 sm:border-l' : ''}`}
            >
              <dd className="order-1 font-mono text-4xl font-semibold tracking-[-0.03em] text-foreground">
                {fact.value}
              </dd>
              <dt className="data-label order-2 mt-1.5">{fact.label}</dt>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
