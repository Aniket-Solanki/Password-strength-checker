// Password analysis engine. Everything here is pure, synchronous and runs
// in the browser: the password is never sent, logged or stored anywhere.
//
// How the estimate works (also explained on the page, section 04):
//   raw entropy  = length x log2(size of the character pool used)
//   deductions   = bits subtracted for patterns an attacker tries early
//                  (common passwords, dictionary words, keyboard walks,
//                  sequences, repeats, dates, leetspeak of a known word)
//   effective    = raw - deductions, floored at a small minimum
// Crack times then assume an attacker must try half the space on average
// (2^(effective-1) guesses) at four stated guessing speeds. These are
// estimates with stated assumptions, not guarantees.

import {
  containedCommonPassword,
  DICTIONARY_WORDS,
  isCommonPassword,
  normalizeLeet,
} from './commonPasswords'

export type StrengthLevel =
  | 'very-weak'
  | 'weak'
  | 'fair'
  | 'good'
  | 'strong'
  | 'excellent'

export type PatternType =
  | 'common'
  | 'dictionary'
  | 'keyboard'
  | 'sequence'
  | 'repeat'
  | 'date'
  | 'leet'

export interface PatternResult {
  type: PatternType
  /** The matched text, e.g. "qwerty" or "2024". */
  match: string
  start: number
  length: number
  severity: 'high' | 'medium' | 'low'
  /** Plain-language explanation of why this weakens the password. */
  detail: string
}

export interface Deduction {
  label: string
  bits: number
  detail: string
}

export interface ChecklistItem {
  id: string
  label: string
  met: boolean
  hint: string
}

export interface Recommendation {
  priority: number
  title: string
  detail: string
}

export interface CrackScenario {
  id: 'online-throttled' | 'online' | 'offline-slow' | 'offline-fast'
  label: string
  guessesPerSecond: number
  assumption: string
  /** Average seconds to guess; may be Infinity for very large spaces. */
  seconds: number
  display: string
}

export interface CharacterDistribution {
  uppercase: number
  lowercase: number
  numbers: number
  symbols: number
  spaces: number
}

export interface HeatmapCell {
  char: string
  state: 'normal' | 'repeated' | 'pattern'
}

export interface PasswordAnalysis {
  length: number
  poolSize: number
  rawEntropy: number
  effectiveEntropy: number
  deductions: Deduction[]
  score: number
  strength: StrengthLevel
  strengthLabel: string
  verdict: string
  isCommon: boolean
  checklist: ChecklistItem[]
  patterns: PatternResult[]
  recommendations: Recommendation[]
  crackTimes: CrackScenario[]
  distribution: CharacterDistribution
  heatmap: HeatmapCell[]
  uniqueCharacters: number
}

const STRENGTH_LABELS: Record<StrengthLevel, string> = {
  'very-weak': 'Very weak',
  weak: 'Weak',
  fair: 'Fair',
  good: 'Good',
  strong: 'Strong',
  excellent: 'Excellent',
}

export function characterPoolSize(password: string): number {
  let pool = 0
  if (/[a-z]/.test(password)) pool += 26
  if (/[A-Z]/.test(password)) pool += 26
  if (/[0-9]/.test(password)) pool += 10
  if (/[^a-zA-Z0-9 ]/.test(password)) pool += 32
  if (/ /.test(password)) pool += 1
  return pool
}

export function rawEntropyBits(password: string): number {
  const pool = characterPoolSize(password)
  if (pool === 0 || password.length === 0) return 0
  return password.length * Math.log2(pool)
}

export function getDistribution(password: string): CharacterDistribution {
  return {
    uppercase: (password.match(/[A-Z]/g) || []).length,
    lowercase: (password.match(/[a-z]/g) || []).length,
    numbers: (password.match(/[0-9]/g) || []).length,
    symbols: (password.match(/[^a-zA-Z0-9 ]/g) || []).length,
    spaces: (password.match(/ /g) || []).length,
  }
}

// --- pattern detectors -----------------------------------------------------

const KEYBOARD_ROWS = [
  'qwertyuiop',
  'asdfghjkl',
  'zxcvbnm',
  '1234567890',
  'qazwsxedcrfvtgbyhnujmikolp', // column walks, roughly
]

function detectKeyboardWalks(lower: string): PatternResult[] {
  const results: PatternResult[] = []
  const seen = new Set<string>()
  for (const row of KEYBOARD_ROWS) {
    for (const source of [row, [...row].reverse().join('')]) {
      // longest walks first so "qwerty" is reported once, not its parts
      for (let len = Math.min(10, source.length); len >= 4; len--) {
        for (let i = 0; i + len <= source.length; i++) {
          const walk = source.slice(i, i + len)
          const at = lower.indexOf(walk)
          if (at === -1) continue
          const key = `${at}:${len}`
          if ([...seen].some((k) => {
            const [s, l] = k.split(':').map(Number)
            return at >= s && at + len <= s + l
          })) continue
          seen.add(key)
          results.push({
            type: 'keyboard',
            match: walk,
            start: at,
            length: len,
            severity: len >= 6 ? 'high' : 'medium',
            detail: `"${walk}" is a keyboard walk. Cracking tools try these in the first minutes.`,
          })
        }
      }
    }
  }
  return results
}

function detectSequences(lower: string): PatternResult[] {
  const results: PatternResult[] = []
  let runStart = 0
  let direction = 0
  const flush = (end: number) => {
    const len = end - runStart
    if (len >= 3 && direction !== 0) {
      const match = lower.slice(runStart, end)
      // pure digit/letter runs only; keyboard detector covers the rest
      if (/^[a-z]+$/.test(match) || /^[0-9]+$/.test(match)) {
        results.push({
          type: 'sequence',
          match,
          start: runStart,
          length: len,
          severity: len >= 5 ? 'high' : 'medium',
          detail: `"${match}" is a ${direction > 0 ? 'rising' : 'falling'} sequence. Sequences are guessed very early.`,
        })
      }
    }
  }
  for (let i = 1; i < lower.length; i++) {
    const diff = lower.charCodeAt(i) - lower.charCodeAt(i - 1)
    if (diff === 1 || diff === -1) {
      if (direction === 0) {
        direction = diff
        runStart = i - 1
      } else if (diff !== direction) {
        flush(i)
        direction = diff
        runStart = i - 1
      }
    } else {
      flush(i)
      direction = 0
      runStart = i
    }
  }
  flush(lower.length)
  return results
}

function detectRepeats(password: string): PatternResult[] {
  const results: PatternResult[] = []
  // same character 3+ times in a row
  for (const m of password.matchAll(/(.)\1{2,}/g)) {
    results.push({
      type: 'repeat',
      match: m[0],
      start: m.index ?? 0,
      length: m[0].length,
      severity: m[0].length >= 5 ? 'high' : 'medium',
      detail: `"${m[0]}" repeats one character. Repeats add length without adding much guessing work.`,
    })
  }
  // whole password is a short unit repeated, e.g. abcabcabc
  for (let unit = 2; unit <= Math.floor(password.length / 2); unit++) {
    if (password.length % unit !== 0) continue
    const chunk = password.slice(0, unit)
    if (chunk.repeat(password.length / unit) === password && !/^(.)\1+$/.test(chunk)) {
      results.push({
        type: 'repeat',
        match: password,
        start: 0,
        length: password.length,
        severity: 'high',
        detail: `The whole password is "${chunk}" repeated. An attacker only has to guess the short unit.`,
      })
      break
    }
  }
  return results
}

function detectDates(password: string): PatternResult[] {
  const results: PatternResult[] = []
  // full date-like runs first: ddmmyyyy / mmddyyyy / yyyymmdd (8 digits)
  for (const m of password.matchAll(/\d{8}/g)) {
    const s = m[0]
    const a = Number(s.slice(0, 2))
    const b = Number(s.slice(2, 4))
    const yearTail = Number(s.slice(4))
    const yearHead = Number(s.slice(0, 4))
    const looksLikeDate =
      (a >= 1 && a <= 31 && b >= 1 && b <= 12 && yearTail >= 1900 && yearTail <= 2099) ||
      (yearHead >= 1900 && yearHead <= 2099 && Number(s.slice(4, 6)) >= 1 &&
        Number(s.slice(4, 6)) <= 12 && Number(s.slice(6)) >= 1 && Number(s.slice(6)) <= 31)
    if (looksLikeDate) {
      results.push({
        type: 'date',
        match: s,
        start: m.index ?? 0,
        length: 8,
        severity: 'high',
        detail: `"${s}" looks like a date. Birthdays and anniversaries are among the first things tried, and there are only ~36,500 dates in a century.`,
      })
    }
  }
  if (results.length === 0) {
    for (const m of password.matchAll(/(?:19|20)\d{2}/g)) {
      results.push({
        type: 'date',
        match: m[0],
        start: m.index ?? 0,
        length: 4,
        severity: 'medium',
        detail: `"${m[0]}" looks like a year. Years add very little: an attacker tries all of them instantly.`,
      })
    }
  }
  return results
}

interface DictionaryHit {
  word: string
  start: number
  leet: boolean
}

function detectDictionaryWords(password: string): DictionaryHit[] {
  const lower = password.toLowerCase()
  const normalized = normalizeLeet(password)
  const hits: DictionaryHit[] = []
  const claimed: Array<[number, number]> = []
  // longest words first so "sunshine" wins over "sun"-style fragments
  const words = [...DICTIONARY_WORDS].sort((a, b) => b.length - a.length)
  for (const word of words) {
    let at = lower.indexOf(word)
    let leet = false
    if (at === -1) {
      at = normalized.indexOf(word)
      leet = at !== -1
    }
    if (at === -1) continue
    const end = at + word.length
    if (claimed.some(([s, e]) => at < e && end > s)) continue
    claimed.push([at, end])
    hits.push({ word, start: at, leet })
  }
  return hits.sort((a, b) => a.start - b.start)
}

// --- crack time ------------------------------------------------------------

export const CRACK_SCENARIOS: Array<
  Omit<CrackScenario, 'seconds' | 'display'>
> = [
  {
    id: 'online-throttled',
    label: 'Online, rate-limited',
    guessesPerSecond: 100 / 3600,
    assumption: 'Attacker guesses through the login page; the site allows about 100 guesses per hour.',
  },
  {
    id: 'online',
    label: 'Online, no rate limit',
    guessesPerSecond: 10,
    assumption: 'Attacker guesses through the login page with no lockout: about 10 guesses per second.',
  },
  {
    id: 'offline-slow',
    label: 'Offline, slow hash (bcrypt/argon2)',
    guessesPerSecond: 10_000,
    assumption: 'Attacker stole the password database, but passwords were hashed slowly: about 10,000 guesses per second.',
  },
  {
    id: 'offline-fast',
    label: 'Offline, fast hash (MD5/SHA-1)',
    guessesPerSecond: 10_000_000_000,
    assumption: 'Attacker stole the database and passwords were hashed fast (or not at all): about 10 billion guesses per second on a GPU rig.',
  },
]

export function formatDuration(seconds: number): string {
  if (!Number.isFinite(seconds)) return 'far longer than the age of the universe'
  if (seconds < 1) return 'less than a second'
  if (seconds < 60) return `${Math.round(seconds)} seconds`
  if (seconds < 3600) return `${Math.round(seconds / 60)} minutes`
  if (seconds < 86_400) return `${(seconds / 3600).toFixed(1)} hours`
  if (seconds < 2_592_000) return `${(seconds / 86_400).toFixed(1)} days`
  if (seconds < 31_536_000) return `${(seconds / 2_592_000).toFixed(1)} months`
  const years = seconds / 31_536_000
  if (years < 1000) return `${years.toFixed(years < 10 ? 1 : 0)} years`
  if (years < 1e6) return `${Math.round(years).toLocaleString('en-IN')} years`
  if (years < 1e9) return `${(years / 1e6).toFixed(1)} million years`
  if (years < 1e12) return `${(years / 1e9).toFixed(1)} billion years`
  if (years < 1e15) return `${(years / 1e12).toFixed(1)} trillion years`
  const exponent = Math.floor(Math.log10(years))
  const mantissa = years / 10 ** exponent
  return `${mantissa.toFixed(1)} x 10^${exponent} years`
}

export function estimateCrackTimes(effectiveEntropy: number): CrackScenario[] {
  // Average case: attacker finds it halfway through the space.
  const averageGuesses = 2 ** Math.max(0, effectiveEntropy - 1)
  return CRACK_SCENARIOS.map((scenario) => {
    const seconds = averageGuesses / scenario.guessesPerSecond
    return { ...scenario, seconds, display: formatDuration(seconds) }
  })
}

// --- scoring ---------------------------------------------------------------

function strengthFor(effectiveEntropy: number): StrengthLevel {
  if (effectiveEntropy < 28) return 'very-weak'
  if (effectiveEntropy < 40) return 'weak'
  if (effectiveEntropy < 55) return 'fair'
  if (effectiveEntropy < 70) return 'good'
  if (effectiveEntropy < 90) return 'strong'
  return 'excellent'
}

export function scoreFor(effectiveEntropy: number): number {
  return Math.max(0, Math.min(100, Math.round((effectiveEntropy / 110) * 100)))
}

export function analyzePassword(password: string): PasswordAnalysis {
  const length = password.length
  const poolSize = characterPoolSize(password)
  const raw = rawEntropyBits(password)
  const lower = password.toLowerCase()
  const distribution = getDistribution(password)
  const deductions: Deduction[] = []
  const patterns: PatternResult[] = []

  const common = length > 0 && isCommonPassword(password)
  const contained = common ? null : containedCommonPassword(password)
  const keyboard = detectKeyboardWalks(lower)
  const sequences = detectSequences(lower).filter(
    // do not double-report a sequence already covered by a keyboard walk
    (s) => !keyboard.some((k) => s.start >= k.start && s.start + s.length <= k.start + k.length),
  )
  const repeats = detectRepeats(password)
  const dates = detectDates(password)
  const dictionary = detectDictionaryWords(password)

  // Passphrase-shaped input: several words separated by spaces/dashes.
  // Character-pool maths wildly overstates these, so estimate word-wise.
  // The checker cannot know which wordlist the words came from, so it
  // assumes ~11 bits per word (less for very common words). The built-in
  // generator uses a 256-word list = exactly 8 bits per word, so its own
  // estimate for a generated passphrase is deliberately more conservative.
  const wordParts = password.split(/[\s\-_]+/).filter((w) => /[a-zA-Z]{3,}/.test(w))
  const isPassphrase = wordParts.length >= 3 && distribution.lowercase >= length * 0.6

  let effective: number
  if (common) {
    patterns.push({
      type: 'common',
      match: password,
      start: 0,
      length,
      severity: 'high',
      detail: 'This is on the built-in list of very common passwords. It is tried in the first seconds of any attack, whatever the maths says.',
    })
  }
  // Other patterns are still collected for display even when the password
  // is common; the entropy cap below is what decides the score.
  {
    if (contained) {
      patterns.push({
        type: 'common',
        match: contained,
        start: lower.indexOf(contained),
        length: contained.length,
        severity: 'high',
        detail: `Contains "${contained}", a very common password. Attackers try common passwords with extra characters added.`,
      })
      deductions.push({
        label: `Contains common password "${contained}"`,
        bits: 25,
        detail: 'The common part contributes almost nothing; only the extra characters help.',
      })
    }

    if (isPassphrase) {
      const knownWords = dictionary.length
      const perWord = knownWords >= wordParts.length / 2 ? 9 : 11
      const extras =
        distribution.numbers * 3.3 + distribution.symbols * 3 + distribution.uppercase * 1
      const wordEstimate = wordParts.length * perWord + extras
      if (wordEstimate < raw) {
        deductions.push({
          label: 'Passphrase estimate',
          bits: raw - wordEstimate,
          detail: `Counted word-wise instead of letter-wise: ${wordParts.length} words x ~${perWord} bits each${extras > 0 ? ' plus a little for digits/symbols/capitals' : ''}.`,
        })
      }
      // dictionary hits inside a passphrase are already priced in above
    } else {
      let dictionaryPenalty = 0
      for (const hit of dictionary) {
        patterns.push({
          type: hit.leet ? 'leet' : 'dictionary',
          match: password.slice(hit.start, hit.start + hit.word.length),
          start: hit.start,
          length: hit.word.length,
          severity: hit.word.length >= 6 ? 'high' : 'medium',
          detail: hit.leet
            ? `This is "${hit.word}" in leetspeak. Swapping a->@ or o->0 fools nobody: cracking tools apply those swaps automatically.`
            : `Contains the dictionary word "${hit.word}". Wordlists are tried before brute force.`,
        })
        const wordRawBits = hit.word.length * Math.log2(Math.max(poolSize, 26))
        dictionaryPenalty += Math.max(6, wordRawBits - 13)
      }
      if (dictionaryPenalty > 0) {
        deductions.push({
          label: 'Dictionary word(s)',
          bits: Math.min(45, dictionaryPenalty),
          detail: 'A known word is worth roughly 13 bits (one pick from a wordlist), not one random choice per letter.',
        })
      }
    }

    for (const walk of keyboard) {
      patterns.push(walk)
      deductions.push({
        label: `Keyboard walk "${walk.match}"`,
        bits: Math.min(30, (walk.length - 2) * 6),
        detail: walk.detail,
      })
    }
    for (const seq of sequences) {
      patterns.push(seq)
      deductions.push({
        label: `Sequence "${seq.match}"`,
        bits: (seq.length - 2) * 4,
        detail: seq.detail,
      })
    }
    for (const repeat of repeats) {
      patterns.push(repeat)
      const bits =
        repeat.length === length && length >= 4
          ? raw * 0.5
          : (repeat.length - 1) * 4
      deductions.push({ label: `Repeat "${repeat.match}"`, bits, detail: repeat.detail })
    }
    for (const date of dates) {
      patterns.push(date)
      deductions.push({
        label: date.length === 8 ? `Date "${date.match}"` : `Year "${date.match}"`,
        bits: date.length === 8 ? 18 : 10,
        detail: date.detail,
      })
    }

    const totalDeductions = deductions.reduce((sum, d) => sum + d.bits, 0)
    effective = Math.max(length > 0 ? 4 : 0, raw - totalDeductions)
  }

  if (common) {
    effective = Math.min(raw, 12)
    deductions.length = 0
    deductions.push({
      label: 'Common password',
      bits: Math.max(0, raw - effective),
      detail: 'Capped at 12 bits: common passwords are guessed from a list, not by brute force.',
    })
  }

  patterns.sort((a, b) => a.start - b.start || b.length - a.length)
  const strength = strengthFor(effective)
  const score = scoreFor(effective)

  const hasPattern = (types: PatternType[]) => patterns.some((p) => types.includes(p.type))
  const checklist: ChecklistItem[] = [
    {
      id: 'length-12',
      label: 'At least 12 characters',
      met: length >= 12,
      hint: 'Length is the single biggest factor. 12+ is the modern baseline.',
    },
    {
      id: 'length-16',
      label: '16 or more characters',
      met: length >= 16,
      hint: 'Long passphrases beat short complicated passwords.',
    },
    {
      id: 'mixed-case',
      label: 'Upper and lower case',
      met: distribution.uppercase > 0 && distribution.lowercase > 0,
      hint: 'Widens the character pool an attacker must search.',
    },
    {
      id: 'number',
      label: 'Contains a number',
      met: distribution.numbers > 0,
      hint: 'Helpful, but a year or 123 at the end adds almost nothing.',
    },
    {
      id: 'symbol',
      label: 'Contains a symbol',
      met: distribution.symbols > 0,
      hint: 'Useful in short passwords; a long passphrase does not strictly need one.',
    },
    {
      id: 'not-common',
      label: 'Not a common password',
      met: !common && !contained,
      hint: 'Checked against the built-in local list only.',
    },
    {
      id: 'no-patterns',
      label: 'No keyboard walks, sequences or dates',
      met: !hasPattern(['keyboard', 'sequence', 'date']),
      hint: 'Patterns are guessed long before brute force starts.',
    },
    {
      id: 'no-dictionary',
      label: 'No dictionary word or leetspeak word',
      met: !hasPattern(['dictionary', 'leet']),
      hint: 'One word is fine inside a long passphrase; alone it is weak.',
    },
    {
      id: 'entropy-60',
      label: 'Effective entropy at least 60 bits',
      met: effective >= 60,
      hint: 'Around 60 bits resists offline attacks for a long time.',
    },
  ]

  const recommendations: Recommendation[] = []
  const add = (title: string, detail: string) =>
    recommendations.push({ priority: recommendations.length + 1, title, detail })

  if (common || contained) {
    add(
      'Stop using this password everywhere',
      'It is on common-password lists, so it will be tried first. Change it on every account where you used it, starting with email and banking.',
    )
  }
  if (length < 12) {
    add(
      'Make it longer',
      'Aim for at least 12 characters, ideally 16+. A passphrase of 5-6 random words is long and still typeable.',
    )
  }
  const worstPattern = patterns.find((p) => p.type !== 'common')
  if (worstPattern && !isPassphrase) {
    add(
      `Remove the pattern "${worstPattern.match}"`,
      worstPattern.detail,
    )
  }
  if (isPassphrase && wordParts.length < 5) {
    add(
      'Add one or two more words',
      'Each extra random word multiplies the guessing work by thousands. 5-6 words is a good target.',
    )
  }
  if (effective >= 60 && !common) {
    add(
      'This is in good shape — protect it properly',
      'Store it in a password manager, never reuse it on another site, and turn on two-factor authentication so the password alone is not enough.',
    )
  } else {
    add(
      'Use a unique password for every account',
      'One leaked site should not unlock the rest. A password manager makes unique passwords practical.',
    )
    add(
      'Turn on two-factor authentication (2FA/MFA)',
      'Even a guessed or leaked password then is not enough on its own. Prefer an authenticator app or passkey over SMS where offered.',
    )
  }

  const verdict = common
    ? 'This password is on common-password lists. Treat it as already known to attackers.'
    : effective < 28
      ? 'An attacker with the password database would likely crack this quickly.'
      : effective < 40
        ? 'Fine against casual guessing, weak if the password database ever leaks.'
        : effective < 55
          ? 'Reasonable for low-risk accounts; go longer for email, banking and anything important.'
          : effective < 70
            ? 'Solid. With uniqueness and 2FA this is a good password.'
            : effective < 90
              ? 'Strong. Offline cracking would take a very long time under the stated assumptions.'
              : 'Excellent length and unpredictability under the stated assumptions. Keep it unique and store it safely.'

  // Heatmap: mark characters that are repeated or part of a pattern.
  const counts = new Map<string, number>()
  for (const ch of password) counts.set(ch, (counts.get(ch) ?? 0) + 1)
  const inPattern = new Array<boolean>(length).fill(false)
  for (const p of patterns) {
    for (let i = p.start; i < Math.min(length, p.start + p.length); i++) inPattern[i] = true
  }
  const heatmap: HeatmapCell[] = [...password].map((char, i) => ({
    char,
    state: inPattern[i] ? 'pattern' : (counts.get(char) ?? 0) > 1 ? 'repeated' : 'normal',
  }))

  return {
    length,
    poolSize,
    rawEntropy: raw,
    effectiveEntropy: effective,
    deductions,
    score,
    strength,
    strengthLabel: STRENGTH_LABELS[strength],
    verdict,
    isCommon: common,
    checklist,
    patterns,
    recommendations,
    crackTimes: estimateCrackTimes(effective),
    distribution,
    heatmap,
    uniqueCharacters: counts.size,
  }
}
