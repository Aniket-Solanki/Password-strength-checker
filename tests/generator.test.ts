import { describe, expect, it } from 'vitest'
import {
  DEFAULT_PASSPHRASE_OPTIONS,
  DEFAULT_PASSWORD_OPTIONS,
  PASSPHRASE_WORDS,
  generatePassphrase,
  generatePassword,
  generatedPassphraseEntropy,
  generatedPasswordEntropy,
  passwordPool,
  randomInt,
} from '@/lib/generator'

describe('randomInt', () => {
  it('stays in range', () => {
    for (let i = 0; i < 500; i++) {
      const value = randomInt(7)
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(7)
    }
  })

  it('rejects invalid max', () => {
    expect(() => randomInt(0)).toThrow()
  })
})

describe('generatePassword', () => {
  it('respects length and includes each selected class', () => {
    for (let i = 0; i < 50; i++) {
      const password = generatePassword(DEFAULT_PASSWORD_OPTIONS)
      expect(password).toHaveLength(16)
      expect(password).toMatch(/[a-z]/)
      expect(password).toMatch(/[A-Z]/)
      expect(password).toMatch(/[0-9]/)
      expect(password).toMatch(/[^a-zA-Z0-9]/)
    }
  })

  it('only uses selected classes', () => {
    const password = generatePassword({
      ...DEFAULT_PASSWORD_OPTIONS,
      uppercase: false,
      symbols: false,
      length: 24,
    })
    expect(password).toMatch(/^[a-z0-9]{24}$/)
  })

  it('excludes ambiguous characters when asked', () => {
    for (let i = 0; i < 50; i++) {
      const password = generatePassword({
        ...DEFAULT_PASSWORD_OPTIONS,
        excludeAmbiguous: true,
        length: 32,
      })
      expect(password).not.toMatch(/[il1Lo0O]/)
    }
  })

  it('throws when no class is selected', () => {
    expect(() =>
      generatePassword({
        length: 16,
        lowercase: false,
        uppercase: false,
        numbers: false,
        symbols: false,
        excludeAmbiguous: false,
      }),
    ).toThrow(/at least one/i)
  })

  it('entropy matches length x log2(pool)', () => {
    const pool = passwordPool(DEFAULT_PASSWORD_OPTIONS)
    expect(generatedPasswordEntropy(DEFAULT_PASSWORD_OPTIONS)).toBeCloseTo(
      16 * Math.log2(pool.length),
      5,
    )
  })

  it('does not repeat itself across calls', () => {
    const seen = new Set(
      Array.from({ length: 100 }, () => generatePassword(DEFAULT_PASSWORD_OPTIONS)),
    )
    expect(seen.size).toBe(100)
  })
})

describe('generatePassphrase', () => {
  it('word list has exactly 256 unique words (8 bits each)', () => {
    expect(PASSPHRASE_WORDS).toHaveLength(256)
    expect(new Set(PASSPHRASE_WORDS).size).toBe(256)
  })

  it('joins the requested number of words with the separator', () => {
    const phrase = generatePassphrase({ ...DEFAULT_PASSPHRASE_OPTIONS, addNumber: false })
    const words = phrase.split('-')
    expect(words).toHaveLength(6)
    for (const word of words) expect(PASSPHRASE_WORDS).toContain(word)
  })

  it('adds number and symbol when asked', () => {
    const phrase = generatePassphrase({
      ...DEFAULT_PASSPHRASE_OPTIONS,
      addNumber: true,
      addSymbol: true,
    })
    expect(phrase).toMatch(/\d{2}[!@#$%^&*]$/)
  })

  it('entropy is 8 bits per word plus extras', () => {
    expect(
      generatedPassphraseEntropy({
        ...DEFAULT_PASSPHRASE_OPTIONS,
        words: 6,
        addNumber: false,
        addSymbol: false,
      }),
    ).toBe(48)
    expect(generatedPassphraseEntropy(DEFAULT_PASSPHRASE_OPTIONS)).toBeCloseTo(
      48 + Math.log2(100),
      5,
    )
  })
})
