import { ChevronDown } from 'lucide-react'
import { COMMON_PASSWORDS } from '@/lib/commonPasswords'

const FAQS = [
  {
    question: 'Is my password sent anywhere?',
    answer:
      'No. Analysis and generation are JavaScript running in your browser. Passwords are never sent, logged or stored, and there is no account. The only network call this page can make is the optional assistant chat, and you should never paste a real password into that chat.',
  },
  {
    question: 'Does this check if my password leaked in a breach?',
    answer: `No, deliberately. It checks a built-in local list of ${COMMON_PASSWORDS.length} very common passwords only. Checking breach databases would mean sending something derived from your password to a third party. For breach checking, use a password manager with breach monitoring or haveibeenpwned.com.`,
  },
  {
    question: 'Why is my long password rated weak?',
    answer:
      'Probably patterns: a dictionary word plus a year, a keyboard walk, or a repeat. Attackers try those combinations first, so the checker subtracts bits for them and lists each deduction in the results.',
  },
  {
    question: 'Password or passphrase — which should I use?',
    answer:
      'For accounts you type into, a 6-8 word passphrase is long and memorable. For accounts stored in a password manager, a 16+ character random password is ideal because you never type it.',
  },
  {
    question: 'What score should I aim for?',
    answer:
      'For important accounts (email, banking), aim for 60+ effective bits with a unique password and 2FA on top. Beyond that, uniqueness and 2FA matter more than chasing 100.',
  },
  {
    question: 'How does the assistant work?',
    answer:
      'It answers from built-in guidance about this site and account security, and works fully offline. If the site owner configures optional API keys, questions may be answered by an external model instead; the assistant labels offline answers. Never paste a real password, OTP or PIN into the chat.',
  },
]

export function PrivacyFaq() {
  return (
    <div>
      <div className="card bg-foreground p-5 text-background sm:p-6">
        <p className="font-mono text-[11px] font-semibold tracking-[0.2em] uppercase">Statement / 06</p>
        <h3 className="mt-2 font-heading text-xl font-bold tracking-[-0.02em] uppercase">Privacy statement</h3>
        <p className="mt-2 leading-relaxed text-background/80">
          Passwords you type or generate here stay on your device. They are not
          transmitted, logged, stored or analysed anywhere else. The theme
          choice is remembered in your browser local storage; assistant chats
          exist only in page memory for the session. Closing the tab erases
          everything typed here.
        </p>
      </div>
      <div className="mt-3 space-y-2.5">
        {FAQS.map((faq) => (
          <details key={faq.question} className="card group p-5 sm:p-6">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-heading text-base font-bold tracking-[-0.01em] text-foreground uppercase [&::-webkit-details-marker]:hidden">
              {faq.question}
              <ChevronDown
                className="h-8 w-8 shrink-0 border-2 border-border-strong bg-accent p-1.5 text-accent-foreground transition-transform duration-150 group-open:rotate-180"
                aria-hidden
              />
            </summary>
            <p className="mt-3 border-t-2 border-border pt-3 leading-relaxed text-muted-foreground">{faq.answer}</p>
          </details>
        ))}
      </div>
    </div>
  )
}
