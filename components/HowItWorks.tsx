import { COMMON_PASSWORDS } from '@/lib/commonPasswords'

const STEPS = [
  {
    title: 'Raw entropy',
    body: 'Length x log2(character pool). Using upper + lower + digits + symbols gives a pool of about 94, so each character adds about 6.55 bits. A 16-character random password starts near 105 bits.',
    formula: 'bits = length x log2(pool)',
  },
  {
    title: 'Pattern deductions',
    body: `Attackers do not brute-force first. They try common-password lists (this site checks ${COMMON_PASSWORDS.length} of them locally), dictionary words, keyboard walks, sequences, repeats, dates and leetspeak swaps. Each detected pattern subtracts bits, and the results list every deduction.`,
    formula: 'effective = raw - deductions',
  },
  {
    title: 'Passphrases counted word-wise',
    body: 'Letter maths wildly overstates a passphrase, so 3+ words are counted per word instead: the checker assumes about 11 bits per word (less for very common words) because it cannot know which wordlist they came from. The generator uses a 256-word list, exactly 8 bits per word, so its estimate for a generated passphrase is deliberately more conservative.',
    formula: 'bits = words x bits-per-word',
  },
  {
    title: 'Crack-time estimates',
    body: 'Average guesses needed is half the space, 2^(bits-1). That is divided by four stated attacker speeds: online rate-limited (100/hour), online unlimited (10/second), offline slow hash like bcrypt (10,000/second) and offline fast hash like MD5 (10 billion/second).',
    formula: 'time = 2^(bits-1) / guesses-per-second',
  },
]

const LIMITS = [
  'It cannot know if you reused the password, shared it, or if it already leaked in a breach. The common-password list is small and local by design.',
  'Entropy assumes the password was chosen randomly from the pool. Human-chosen passwords are usually weaker than the raw number, which is what the deductions try to correct.',
  'Crack times depend on the stated speeds. Hardware and hashing choices change; treat the numbers as order-of-magnitude guidance.',
  'A strong password does not stop phishing. If you type it into a fake site, strength does not matter — use 2FA or passkeys.',
]

export function HowItWorks() {
  return (
    <div>
      <ol className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {STEPS.map((step, index) => (
          <li key={step.title} className="card p-5 sm:p-6">
            <p className="inline-block border-2 border-border-strong bg-accent px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.16em] text-accent-foreground uppercase">
              Step 0{index + 1}
            </p>
            <h3 className="card-title mt-3 text-xl">{step.title}</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">{step.body}</p>
            <p className="mt-4 border-2 border-border-strong bg-surface px-4 py-2.5 font-mono text-sm font-semibold break-all text-foreground">
              {step.formula}
            </p>
          </li>
        ))}
      </ol>
      <div className="card mt-3 border-l-8 border-l-accent p-5 sm:p-6">
        <h3 className="card-title text-xl">Honest limits</h3>
        <ul className="mt-3 list-[square] space-y-2 pl-5 leading-relaxed text-muted-foreground marker:text-accent-strong">
          {LIMITS.map((limit) => (
            <li key={limit}>{limit}</li>
          ))}
        </ul>
      </div>
    </div>
  )
}
