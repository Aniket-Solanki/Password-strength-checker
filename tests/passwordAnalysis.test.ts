import { describe, expect, it } from 'vitest'
import {
  analyzePassword,
  characterPoolSize,
  estimateCrackTimes,
  formatDuration,
  rawEntropyBits,
  scoreFor,
} from '@/lib/passwordAnalysis'
import { COMMON_PASSWORDS, isCommonPassword } from '@/lib/commonPasswords'

describe('entropy', () => {
  it('computes pool size from classes used', () => {
    expect(characterPoolSize('abc')).toBe(26)
    expect(characterPoolSize('aB1!')).toBe(94)
    expect(characterPoolSize('a b')).toBe(27)
    expect(characterPoolSize('')).toBe(0)
  })

  it('raw entropy is length x log2(pool)', () => {
    expect(rawEntropyBits('abcdefgh')).toBeCloseTo(8 * Math.log2(26), 5)
    expect(rawEntropyBits('')).toBe(0)
  })

  it('score maps effective bits onto 0-100', () => {
    expect(scoreFor(0)).toBe(0)
    expect(scoreFor(55)).toBe(50)
    expect(scoreFor(110)).toBe(100)
    expect(scoreFor(500)).toBe(100)
  })
})

describe('common passwords', () => {
  it('flags exact common passwords and caps their entropy', () => {
    const analysis = analyzePassword('password123')
    expect(analysis.isCommon).toBe(true)
    expect(analysis.effectiveEntropy).toBeLessThanOrEqual(12)
    expect(analysis.strength).toBe('very-weak')
    expect(analysis.recommendations[0].title).toMatch(/stop using/i)
  })

  it('matches through leetspeak normalisation', () => {
    expect(isCommonPassword('P@ssw0rd')).toBe(true)
    expect(isCommonPassword('Xq7!mZ2#vL9&pR4')).toBe(false)
  })

  it('flags a common password contained in a longer one', () => {
    const analysis = analyzePassword('xxpassword123xx!')
    expect(analysis.isCommon).toBe(false)
    expect(analysis.patterns.some((p) => p.type === 'common')).toBe(true)
    expect(analysis.effectiveEntropy).toBeLessThan(analysis.rawEntropy - 20)
  })

  it('list has no duplicates', () => {
    expect(new Set(COMMON_PASSWORDS).size).toBe(COMMON_PASSWORDS.length)
  })
})

describe('pattern detection', () => {
  it('detects keyboard walks', () => {
    const analysis = analyzePassword('qwerty123')
    expect(analysis.patterns.some((p) => p.type === 'keyboard')).toBe(true)
    expect(analysis.effectiveEntropy).toBeLessThan(28)
  })

  it('detects sequences', () => {
    const analysis = analyzePassword('XabcdY9876!')
    expect(analysis.patterns.some((p) => p.type === 'sequence')).toBe(true)
  })

  it('detects repeats and repeated units', () => {
    expect(
      analyzePassword('aaabbbCCC111').patterns.some((p) => p.type === 'repeat'),
    ).toBe(true)
    const unit = analyzePassword('abcabcabcabc')
    expect(unit.patterns.some((p) => p.type === 'repeat' && p.severity === 'high')).toBe(true)
    expect(unit.effectiveEntropy).toBeLessThan(unit.rawEntropy * 0.6)
  })

  it('detects years and full dates', () => {
    const year = analyzePassword('sunshine2024')
    expect(year.patterns.some((p) => p.type === 'date' && p.match === '2024')).toBe(true)
    expect(year.patterns.some((p) => p.type === 'dictionary')).toBe(true)
    expect(year.effectiveEntropy).toBeLessThan(28)

    const date = analyzePassword('Xk9!15082024')
    expect(date.patterns.some((p) => p.type === 'date' && p.length === 8)).toBe(true)
  })

  it('detects dictionary words and leetspeak words', () => {
    expect(
      analyzePassword('MonkeyBusiness99').patterns.some((p) => p.type === 'dictionary'),
    ).toBe(true)
    const leet = analyzePassword('5un5h1n3!x')
    expect(leet.patterns.some((p) => p.type === 'leet')).toBe(true)
  })

  it('does not double-report sequences inside keyboard walks', () => {
    const analysis = analyzePassword('asdfghjkl')
    const overlaps = analysis.patterns.filter(
      (p) => p.type === 'sequence' && p.start >= 0 && p.start + p.length <= 9,
    )
    expect(overlaps).toHaveLength(0)
  })
})

describe('passphrases and strong passwords', () => {
  it('counts passphrases word-wise, not letter-wise', () => {
    const analysis = analyzePassword('anchor-tulip-reef-velvet-otter-42')
    expect(analysis.effectiveEntropy).toBeLessThan(analysis.rawEntropy)
    expect(analysis.effectiveEntropy).toBeGreaterThan(55)
    expect(analysis.effectiveEntropy).toBeLessThan(90)
    expect(analysis.deductions.some((d) => d.label.includes('Passphrase'))).toBe(true)
  })

  it('rates a long random password strong or better with no deductions', () => {
    const analysis = analyzePassword('Xq7!mZ2#vL9&pR4w')
    expect(analysis.deductions).toHaveLength(0)
    expect(analysis.effectiveEntropy).toBeGreaterThan(90)
    expect(['strong', 'excellent']).toContain(analysis.strength)
    expect(analysis.score).toBeGreaterThan(80)
  })

  it('checklist and heatmap stay consistent with the password', () => {
    const analysis = analyzePassword('sunshine2024')
    expect(analysis.checklist).toHaveLength(9)
    expect(analysis.heatmap).toHaveLength(12)
    expect(analysis.heatmap.some((c) => c.state === 'pattern')).toBe(true)
    expect(analysis.distribution.numbers).toBe(4)
  })
})

describe('crack times', () => {
  it('uses half the space and the stated speeds', () => {
    const scenarios = estimateCrackTimes(41)
    const offlineFast = scenarios.find((s) => s.id === 'offline-fast')!
    // 2^40 guesses at 1e10/sec
    expect(offlineFast.seconds).toBeCloseTo(2 ** 40 / 1e10, 5)
    const throttled = scenarios.find((s) => s.id === 'online-throttled')!
    expect(throttled.guessesPerSecond).toBeCloseTo(100 / 3600, 8)
    expect(throttled.seconds).toBeGreaterThan(offlineFast.seconds)
  })

  it('formats durations readably', () => {
    expect(formatDuration(0.2)).toBe('less than a second')
    expect(formatDuration(90)).toBe('2 minutes')
    expect(formatDuration(31_536_000 * 5)).toMatch(/5\.0 years/)
    expect(formatDuration(31_536_000 * 2e12)).toMatch(/trillion years/)
    expect(formatDuration(Infinity)).toMatch(/universe/)
  })

  it('weak passwords crack instantly offline, strong ones do not', () => {
    const weak = analyzePassword('123456')
    expect(
      weak.crackTimes.find((s) => s.id === 'offline-fast')!.display,
    ).toBe('less than a second')
    const strong = analyzePassword('Xq7!mZ2#vL9&pR4wT8$')
    expect(
      strong.crackTimes.find((s) => s.id === 'offline-fast')!.seconds,
    ).toBeGreaterThan(31_536_000 * 1000)
  })
})
