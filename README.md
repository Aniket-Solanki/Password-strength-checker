# Password Strength Checker

An educational single-page web app that analyses password strength and
generates strong passwords — **entirely in the browser**. Passwords typed or
generated here are never sent, logged or stored.

Live: https://pswd-check-vyom.vercel.app/

## What it does

The page is organised in numbered sections:

1. **Check** — type a password (or use the built-in examples) with
   show/hide, copy and clear controls.
2. **Results** — score out of 100, strength label, effective entropy in
   bits, itemised pattern deductions, a checklist, crack-time estimates for
   four attacker scenarios, pattern detection (common passwords, dictionary
   words, keyboard walks, sequences, repeats, dates, leetspeak), a
   per-character map, character distribution and prioritised
   recommendations.
3. **Generate** — random passwords (length, character classes, exclude
   look-alike characters) and word passphrases (256-word list, separator,
   capitalise, add number/symbol), using `crypto.getRandomValues`, with
   entropy shown, copy, and "use in checker".
4. **How scoring works** — the entropy maths, deduction rules, crack-time
   assumptions and honest limits.
5. **Learn** — 2FA/MFA, passkeys, phishing, OTP/UPI scams, hacked-account
   recovery, password managers and backups.
6. **Privacy & FAQ** — privacy statement and common questions.

Plus a floating help assistant (bottom-right) that answers questions about
the site and account security. It works fully offline from built-in
guidance; optional API keys can upgrade it to a hosted model (see below).
It never asks for a password and warns against pasting one.

Light and dark themes (sharp black / cyan / white technical-instrument
style: square corners, grid rules, numbered sections, mono data labels) follow
`prefers-color-scheme` first, with a labelled Dark/Light toggle that
remembers the choice on the device.

## How the score works

- **Raw entropy** = `length x log2(character pool)`.
- **Deductions** are subtracted for patterns attackers try early: common
  passwords (built-in local list of 299), dictionary words, keyboard walks,
  sequences, repeats, dates/years and leetspeak of known words. Passphrases
  (3+ words) are counted word-wise instead of letter-wise.
- **Effective entropy** = raw − deductions. A common password is capped at
  12 bits regardless of length.
- **Crack times** assume the attacker tries half the space on average
  (`2^(bits-1)` guesses) at stated speeds: online rate-limited 100/hour,
  online unlimited 10/second, offline slow hash (bcrypt/argon2)
  10,000/second, offline fast hash (MD5/SHA-1) 10 billion/second.

### Honest limits

- This is an estimate of guessing difficulty, not a guarantee.
- The common-password list is small and local by design. It is **not** a
  breach database, and the site never sends a password or hash anywhere for
  breach checking. "Not on the list" does not prove a password never leaked.
- It cannot know if a password was reused, shared or phished. Uniqueness
  and two-factor authentication matter as much as strength.

## Privacy

- Password analysis and generation run locally in JavaScript; nothing is
  transmitted, logged or stored. There are no accounts and no analytics.
- The theme choice is kept in `localStorage`. Assistant chats exist only in
  page memory for the session.
- If optional assistant API keys are configured, chat questions (never
  passwords from the checker) are sent to that provider. Offline answers
  are labelled "Offline guidance".

## Optional assistant API keys

The assistant needs no keys. If the site owner sets these server-side
environment variables (for example in Vercel project settings), providers
are tried in order, one attempt each with a timeout, then it falls back to
offline answers:

1. `NVIDIA_API_KEY` — NVIDIA NIM `nvidia/nemotron-3-ultra-550b-a55b`
2. `NVIDIA_API_KEY` — NVIDIA NIM `meta/llama-3.1-8b-instruct`
3. `OPENROUTER_API_KEY` — OpenRouter `openrouter/free`

See `.env.example`. Never commit real keys.

## Tech

Next.js 16, React 19, TypeScript, Tailwind CSS v4, lucide-react icons,
Space Grotesk / Inter / JetBrains Mono via `next/font`. No database.

## Run and verify

```bash
pnpm install
pnpm dev          # local development
pnpm test         # Vitest: engine, generator, assistant (44 tests)
pnpm typecheck    # tsc --noEmit
pnpm lint         # ESLint (Next core-web-vitals)
pnpm build        # production build
pnpm start        # serve the production build
```

## Project structure

```
app/            page, layout, theme CSS, /api/assistant route
components/     navbar, hero, cards, generator, assistant, footer
lib/            passwordAnalysis (engine), commonPasswords, generator
lib/assistant/  offline answers, provider chain + system prompt
tests/          Vitest suites
```
