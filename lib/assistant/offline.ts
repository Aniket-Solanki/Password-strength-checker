// Built-in offline answers for the assistant. This is the primary mode:
// the assistant is fully useful with no API keys and no network calls.
// Matching is simple keyword scoring over the topics below.

export interface OfflineTopic {
  id: string
  keywords: string[]
  answer: string
}

export const SUGGESTED_PROMPTS: readonly string[] = [
  'How does the scoring work?',
  'What makes a password strong?',
  'How do I use the generator?',
  'Is my password sent anywhere?',
  'What is two-factor authentication?',
  'I got an OTP I did not ask for. What now?',
  'Someone may have hacked my account',
]

export const OFFLINE_TOPICS: OfflineTopic[] = [
  {
    id: 'navigation',
    keywords: ['where is', 'where do', 'where can', 'find', 'navigate', 'section', 'page', 'menu', 'how do i use this site', 'what can this site do', 'features'],
    answer: [
      'This site has one page with numbered sections:',
      '',
      '- **01 Check** — [type a password and see its strength](#check)',
      '- **02 Results** — score, crack-time estimates, patterns and recommendations',
      '- **03 Generate** — [create a random password or passphrase](#generate)',
      '- **04 How scoring works** — [the entropy maths and its limits](#how-it-works)',
      '- **05 Learn** — [MFA, passkeys, phishing and what to do if hacked](#learn)',
      '- **06 Privacy & FAQ** — [what happens to your data (nothing)](#privacy)',
      '',
      'Use the links in the top bar, or just scroll. The Dark/Light button in the top bar switches the theme.',
    ].join('\n'),
  },
  {
    id: 'scoring',
    keywords: ['score', 'scoring', 'how does it work', 'how is', 'calculated', 'entropy', 'bits', 'grade'],
    answer: [
      'The score comes from **effective entropy**, measured in bits:',
      '',
      '1. **Raw entropy** = length x log2(character pool). A 16-character password using upper, lower, digits and symbols has a pool of about 94, so roughly 16 x 6.55 = 105 bits.',
      '2. **Deductions** are subtracted for patterns attackers try early: common passwords, dictionary words, keyboard walks like `qwerty`, sequences like `123`, repeats and dates.',
      '3. The remaining bits set the score and the crack-time estimates.',
      '',
      'Every deduction is listed in the results so you can see exactly why a password lost points. Full explanation: [04 How scoring works](#how-it-works).',
      '',
      'One honest limit: this estimates guessing difficulty. It cannot know if you reused the password or if it already leaked somewhere.',
    ].join('\n'),
  },
  {
    id: 'crack-time',
    keywords: ['crack', 'how long', 'brute force', 'guess', 'attacker speed', 'gpu', 'hash'],
    answer: [
      'Crack times assume the attacker must try **half the space on average** (2^(bits-1) guesses) at four stated speeds:',
      '',
      '- **Online, rate-limited** — about 100 guesses/hour through the login page',
      '- **Online, no rate limit** — about 10 guesses/second',
      '- **Offline, slow hash** (bcrypt/argon2) — about 10,000 guesses/second after a database leak',
      '- **Offline, fast hash** (MD5/SHA-1) — about 10 billion guesses/second on a GPU rig',
      '',
      'The offline numbers are why length matters: you do not control how a website stored your password. These are estimates with stated assumptions, not promises.',
    ].join('\n'),
  },
  {
    id: 'strong-password',
    keywords: ['strong password', 'good password', 'make a password', 'choose a password', 'password tips', 'memorable', 'passphrase'],
    answer: [
      'A strong password is **long, random and unique**:',
      '',
      '- **Long:** 16+ characters, or a passphrase of 5-6 random words like `anchor-tulip-reef-velvet-otter-42`. Length beats clever substitutions.',
      '- **Random:** not a name, date, quote or keyboard pattern. `P@ssw0rd!` is weak — tools apply those swaps automatically.',
      '- **Unique:** a different password for every account, so one leak does not unlock the rest.',
      '',
      'Use the [generator in section 03](#generate) and store the result in a password manager so you only memorise one master password. Then turn on two-factor authentication.',
    ].join('\n'),
  },
  {
    id: 'generator',
    keywords: ['generator', 'generate', 'create a password', 'random password'],
    answer: [
      'The generator is in [section 03](#generate). Two modes:',
      '',
      '- **Password** — pick a length (16+ recommended) and which character types to include.',
      '- **Passphrase** — random words from a 256-word list. Each word adds exactly 8 bits, so 6 words = 48 bits, 8 words = 64 bits.',
      '',
      'It uses your browser cryptographic random generator (`crypto.getRandomValues`). The result exists only on your device until you copy it. "Use in checker" drops it into section 01 so you can see its analysis.',
    ].join('\n'),
  },
  {
    id: 'privacy',
    keywords: ['privacy', 'sent anywhere', 'sent', 'stored', 'server', 'safe to type', 'track', 'data', 'leak my password', 'trust'],
    answer: [
      'Your password **never leaves this device**. The analysis is plain JavaScript running in your browser: nothing is sent, logged or stored, and there is no account or analytics tracking your password.',
      '',
      'Two honest cautions:',
      '',
      '- Do not paste your real password into this chat or any chat. The checker box is local; a chat message is not the place for secrets.',
      '- As a habit, only type real passwords into the site they belong to. This checker is designed so you do not have to trust it with a real one — try examples or generated passwords instead.',
      '',
      'More detail: [06 Privacy & FAQ](#privacy).',
    ].join('\n'),
  },
  {
    id: 'common-list',
    keywords: ['common password', 'breach', 'have i been pwned', 'hibp', 'leaked', 'database'],
    answer: [
      'The checker compares your password against a **built-in list of about 300 very common passwords**, locally on your device. If it matches, attackers will try it in the first seconds.',
      '',
      'Important limit: this is **not** a breach database. "Not on the list" does not prove a password never leaked. This site deliberately does not check breach databases, because that would mean sending something derived from your password to a third party.',
      '',
      'To check real breaches, use a password manager with breach monitoring, or the well-known haveibeenpwned.com service, which is designed to check without revealing your full password. If a password has leaked, change it everywhere you used it and turn on 2FA.',
    ].join('\n'),
  },
  {
    id: 'mfa',
    keywords: ['mfa', '2fa', 'two factor', 'two-factor', 'authenticator', 'otp app', 'verification code'],
    answer: [
      '**Two-factor authentication (2FA/MFA)** means logging in needs your password **plus** a second proof, usually a code from an authenticator app, a passkey, or a security key.',
      '',
      '- Even if your password leaks or is guessed, the attacker still cannot get in.',
      '- Prefer an **authenticator app or passkey** over SMS codes where offered: SMS can be intercepted or SIM-swapped.',
      '- Turn it on first for email (it resets everything else), banking, and social accounts.',
      '- Save the backup/recovery codes somewhere safe, offline.',
      '',
      'Never share a login code with anyone, including someone claiming to be from the bank or support. Real support never asks for it.',
    ].join('\n'),
  },
  {
    id: 'passkeys',
    keywords: ['passkey', 'passkeys', 'fingerprint login', 'face unlock login', 'webauthn'],
    answer: [
      'A **passkey** replaces the password with a cryptographic key pair stored on your device. You approve sign-in with your fingerprint, face or device PIN.',
      '',
      '- Nothing to memorise, nothing to type into a fake website — passkeys only work on the real site, so they resist phishing.',
      '- The website never receives a secret it could leak.',
      '- Where a service offers passkeys (Google, Apple, Microsoft, many banks and apps), they are usually the strongest and easiest option.',
      '',
      'Keep a strong password + 2FA as backup where the service still allows password login.',
    ].join('\n'),
  },
  {
    id: 'phishing',
    keywords: ['phishing', 'fake', 'scam link', 'suspicious message', 'suspicious email', 'fraud message'],
    answer: [
      '**Phishing** tricks you into entering your password or OTP on a fake page or approving a fake request.',
      '',
      'Red flags:',
      '',
      '- Urgency: "account blocked in 2 hours", "verify now or lose money"',
      '- Links that do not match the real domain (check every letter)',
      '- Requests for OTP, PIN, CVV or full card number — no bank ever asks',
      '- Unexpected attachments or apps to install for "support" / screen sharing',
      '',
      'Safe habit: never use the link in the message. Open the official app or type the address yourself, and check there. If you already entered details, change that password immediately and call the bank on the number on your card.',
    ].join('\n'),
  },
  {
    id: 'otp-upi',
    keywords: ['otp', 'upi', 'qr code', 'collect request', 'payment request', 'gpay', 'phonepe', 'paytm', 'bank call'],
    answer: [
      'Rules that stop most OTP/UPI fraud:',
      '',
      '- **Never share an OTP** with anyone, for any reason. It is a key to your account, not a confirmation code for them.',
      '- **Receiving money never needs a PIN, OTP or QR scan.** Scanning a QR or entering a UPI PIN always **sends** money.',
      '- Decline unexpected UPI "collect requests" — approving one pays the requester.',
      '- An OTP you did not request means someone is trying to log in or transact. Do not share it, check your account in the official app, and change the password if anything looks off.',
      '- If money is gone: call your bank immediately (number on your card), then report at cybercrime.gov.in or the 1930 helpline in India. Speed matters for freezing the transaction.',
    ].join('\n'),
  },
  {
    id: 'hacked',
    keywords: ['hacked', 'compromised', 'someone logged in', 'account taken', 'locked out', 'stolen account'],
    answer: [
      'If an account may be hacked, act in this order:',
      '',
      '1. **Secure your email first** — it resets everything else. Change its password from a clean device and turn on 2FA.',
      '2. Change the hacked account password; choose "sign out all devices" if offered.',
      '3. Turn on two-factor authentication and check recovery email/phone are still yours.',
      '4. Check sent mail, forwarding rules, linked apps and recent activity for changes you did not make.',
      '5. Change the same password anywhere else you reused it — assume it is public now.',
      '6. For banking/UPI, call the bank immediately and ask them to freeze or watch the account.',
      '',
      'Generate the new passwords in [section 03](#generate) and store them in a password manager.',
    ].join('\n'),
  },
  {
    id: 'manager',
    keywords: ['password manager', 'remember all', 'store passwords', 'vault', 'bitwarden', '1password'],
    answer: [
      'A **password manager** stores a unique, random password for every account in an encrypted vault. You memorise one strong master passphrase; it fills the rest.',
      '',
      '- This is what makes "unique password everywhere" realistic.',
      '- Well-known options include Bitwarden (free tier), 1Password, Apple Passwords / iCloud Keychain and Google Password Manager.',
      '- Protect the vault with a long passphrase (6+ random words) and 2FA.',
      '- Never store passwords in plain notes, screenshots or chat messages.',
    ].join('\n'),
  },
  {
    id: 'reuse',
    keywords: ['reuse', 'same password', 'everywhere', 'credential stuffing'],
    answer: [
      'Reusing one password everywhere is the biggest real-world risk. When any site leaks, attackers automatically try that email + password on hundreds of other sites (**credential stuffing**).',
      '',
      'Fix order: email first, then banking/UPI, then social accounts, then the rest. A password manager plus the [generator](#generate) makes each one unique without memorising them.',
    ].join('\n'),
  },
  {
    id: 'backups',
    keywords: ['backup', 'backups', 'recovery codes', 'lost phone', 'ransomware'],
    answer: [
      'Backups protect you when a device is lost, broken or hit by ransomware:',
      '',
      '- Follow **3-2-1**: 3 copies, on 2 different types of storage, 1 copy offsite (cloud or another location).',
      '- Back up photos, documents and your password-manager vault export if it offers one.',
      '- Keep 2FA recovery codes printed or in a safe place — they are your way back in if you lose your phone.',
      '- Test that a restore actually works; an untested backup is a hope, not a backup.',
    ].join('\n'),
  },
  {
    id: 'wifi-updates',
    keywords: ['wifi', 'wi-fi', 'public network', 'update', 'antivirus', 'malware', 'virus'],
    answer: [
      'Basic device hygiene that actually matters:',
      '',
      '- **Install updates** for your OS, browser and apps — most attacks use already-fixed holes.',
      '- On public Wi-Fi, avoid banking; prefer mobile data or a trusted VPN. HTTPS protects content, but fake login pages still work.',
      '- Only install apps from official stores, and be suspicious of "support" apps that ask for screen sharing or accessibility access.',
      '- A built-in defender (Windows Security, Play Protect, XProtect) plus caution beats random "cleaner" apps.',
    ].join('\n'),
  },
  {
    id: 'theme',
    keywords: ['dark mode', 'light mode', 'theme', 'toggle'],
    answer:
      'Use the **Dark / Light** button in the top bar. The site starts from your device preference (prefers-color-scheme) and remembers your choice on this device only.',
  },
  {
    id: 'greeting',
    keywords: ['hello', 'hi', 'hey', 'namaste'],
    answer:
      'Hello. I can explain how the scoring works, help you pick or generate a strong password, or walk through MFA, phishing, OTP/UPI scams and hacked-account recovery. Please do not paste a real password here — use the checker in [section 01](#check), which never sends it anywhere.',
  },
]

export const OFFLINE_FALLBACK = [
  'I do not have a built-in answer for that yet. I can help with:',
  '',
  '- How the score, entropy and crack times are calculated',
  '- Choosing or generating a strong password or passphrase',
  '- Privacy: what happens to passwords typed here (nothing leaves your device)',
  '- Two-factor authentication and passkeys',
  '- Phishing, OTP and UPI scams',
  '- What to do if an account is hacked',
  '- Password managers, reuse and backups',
  '',
  'Try one of the suggested questions, or rephrase with a keyword like "entropy", "MFA" or "phishing". And please never paste a real password into this chat.',
].join('\n')

function scoreTopic(topic: OfflineTopic, query: string): number {
  let score = 0
  for (const keyword of topic.keywords) {
    // short keywords ("hi", "otp") must match as whole words, not substrings
    const found =
      keyword.length <= 3 ? query.includes(` ${keyword} `) : query.includes(keyword)
    if (found) score += keyword.includes(' ') ? 3 : 2
  }
  return score
}

/** Best built-in answer for a question, or the fallback listing topics. */
export function offlineAnswer(question: string): string {
  const query = ` ${question.toLowerCase().replace(/[^a-z0-9\s-]/g, ' ')} `
  let best: OfflineTopic | null = null
  let bestScore = 0
  for (const topic of OFFLINE_TOPICS) {
    const score = scoreTopic(topic, query)
    if (score > bestScore) {
      best = topic
      bestScore = score
    }
  }
  return best && bestScore >= 2 ? best.answer : OFFLINE_FALLBACK
}
