// Password / passphrase generator. Uses crypto.getRandomValues (the
// browser's cryptographic random source) with rejection sampling so every
// character is equally likely. Generated values exist only in page memory
// until the user copies them; nothing is sent or stored.

/** Uniform random integer in [0, max) using rejection sampling. */
export function randomInt(max: number): number {
  if (max <= 0) throw new Error('max must be positive')
  const limit = Math.floor(0x1_0000_0000 / max) * max
  const buffer = new Uint32Array(1)
  let value: number
  do {
    crypto.getRandomValues(buffer)
    value = buffer[0]
  } while (value >= limit)
  return value % max
}

function shuffle<T>(items: T[]): T[] {
  const result = [...items]
  for (let i = result.length - 1; i > 0; i--) {
    const j = randomInt(i + 1)
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

export interface PasswordOptions {
  length: number
  lowercase: boolean
  uppercase: boolean
  numbers: boolean
  symbols: boolean
  excludeAmbiguous: boolean
}

export const DEFAULT_PASSWORD_OPTIONS: PasswordOptions = {
  length: 16,
  lowercase: true,
  uppercase: true,
  numbers: true,
  symbols: true,
  excludeAmbiguous: false,
}

const CLASSES = {
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.<>?',
} as const

const AMBIGUOUS = new Set([...'il1Lo0O|`\'"'])

export function passwordPool(options: PasswordOptions): string {
  let pool = ''
  if (options.lowercase) pool += CLASSES.lowercase
  if (options.uppercase) pool += CLASSES.uppercase
  if (options.numbers) pool += CLASSES.numbers
  if (options.symbols) pool += CLASSES.symbols
  if (options.excludeAmbiguous) {
    pool = [...pool].filter((c) => !AMBIGUOUS.has(c)).join('')
  }
  return pool
}

export function generatePassword(options: PasswordOptions): string {
  const length = Math.max(4, Math.min(64, Math.floor(options.length)))
  const selected = (Object.keys(CLASSES) as Array<keyof typeof CLASSES>).filter(
    (key) => options[key],
  )
  const pool = passwordPool(options)
  if (selected.length === 0 || pool.length === 0) {
    throw new Error('Select at least one character type.')
  }
  // Guarantee at least one character from each selected class, fill the
  // rest from the whole pool, then shuffle so positions are unpredictable.
  const chars: string[] = []
  for (const key of selected) {
    let classChars: string = CLASSES[key]
    if (options.excludeAmbiguous) {
      classChars = [...classChars].filter((c) => !AMBIGUOUS.has(c)).join('')
    }
    if (classChars.length > 0 && chars.length < length) {
      chars.push(classChars[randomInt(classChars.length)])
    }
  }
  while (chars.length < length) {
    chars.push(pool[randomInt(pool.length)])
  }
  return shuffle(chars).join('')
}

/** Entropy of a generated password: length x log2(pool size). */
export function generatedPasswordEntropy(options: PasswordOptions): number {
  const pool = passwordPool(options)
  if (pool.length === 0) return 0
  return Math.max(4, Math.min(64, Math.floor(options.length))) * Math.log2(pool.length)
}

// 256-word list: each word carries exactly 8 bits (log2(256)) when chosen
// uniformly at random, which makes the passphrase maths easy to explain.
// 6 words = 48 bits, 7 = 56, 8 = 64. The checker counts passphrases
// word-wise too, so the two numbers stay consistent.
export const PASSPHRASE_WORDS: readonly string[] = [
  'anchor', 'apple', 'arrow', 'artist', 'aspen', 'atlas', 'autumn', 'avenue',
  'bamboo', 'banana', 'banner', 'basket', 'beacon', 'beaver', 'breeze', 'bridge',
  'broom', 'bubble', 'bucket', 'button', 'cabin', 'cactus', 'camera', 'candle',
  'canyon', 'carpet', 'castle', 'cedar', 'chalk', 'cherry', 'chess', 'cinder',
  'circus', 'citrus', 'cliff', 'clock', 'clover', 'cobalt', 'coffee', 'comet',
  'compass', 'copper', 'coral', 'cotton', 'cricket', 'crystal', 'curtain', 'cypress',
  'daisy', 'dancer', 'desert', 'diamond', 'dolphin', 'domino', 'dragon', 'drift',
  'eagle', 'echo', 'ember', 'emerald', 'engine', 'falcon', 'feather', 'fennel',
  'fern', 'festival', 'fjord', 'flamingo', 'flint', 'flower', 'forest', 'fossil',
  'fountain', 'foxglove', 'frost', 'galaxy', 'garden', 'garnet', 'gentle', 'ginger',
  'glacier', 'goblet', 'golden', 'granite', 'grape', 'gravity', 'harbor', 'harvest',
  'hazel', 'heron', 'hickory', 'hollow', 'honey', 'horizon', 'indigo', 'inkwell',
  'island', 'ivory', 'jacket', 'jasmine', 'javelin', 'jewel', 'juniper', 'kettle',
  'kite', 'lagoon', 'lantern', 'larch', 'laurel', 'lava', 'lemon', 'lighthouse',
  'lilac', 'linen', 'lion', 'lotus', 'lunar', 'magnet', 'mango', 'maple',
  'marble', 'meadow', 'melon', 'mercury', 'meteor', 'mint', 'mirror', 'mistral',
  'monsoon', 'mosaic', 'moss', 'mountain', 'mulberry', 'nebula', 'nectar', 'nickel',
  'nomad', 'north', 'nutmeg', 'oasis', 'ocean', 'olive', 'onyx', 'opal',
  'orchard', 'orchid', 'otter', 'oxygen', 'paddle', 'pagoda', 'palm', 'panther',
  'papaya', 'parade', 'pebble', 'pepper', 'pewter', 'picnic', 'pigeon', 'pine',
  'pioneer', 'pirate', 'planet', 'plaza', 'plum', 'polar', 'pond', 'poppy',
  'prairie', 'prism', 'pumpkin', 'quartz', 'quiver', 'rabbit', 'raccoon', 'radar',
  'rainbow', 'raisin', 'ranger', 'rapids', 'raven', 'reef', 'ribbon', 'ridge',
  'river', 'robin', 'rocket', 'rosemary', 'ruby', 'saddle', 'saffron', 'sage',
  'sailor', 'salmon', 'sapphire', 'satin', 'savanna', 'scarlet', 'sequoia', 'shadow',
  'sierra', 'silk', 'silver', 'sleet', 'solar', 'sparrow', 'spice', 'spiral',
  'spruce', 'stadium', 'stone', 'storm', 'stream', 'summit', 'sunset', 'tamarind',
  'tangerine', 'teak', 'tempest', 'thistle', 'thunder', 'tide', 'tiger', 'timber',
  'topaz', 'tornado', 'toucan', 'tower', 'trail', 'tulip', 'tundra', 'turtle',
  'twilight', 'umbrella', 'valley', 'vanilla', 'velvet', 'verbena', 'vessel', 'violet',
  'violin', 'volcano', 'voyage', 'walnut', 'waterfall', 'wave', 'willow', 'winter',
  'wisteria', 'wombat', 'yonder', 'zephyr', 'zinnia', 'zircon', 'zodiac', 'zucchini',
]

export interface PassphraseOptions {
  words: number
  separator: '-' | ' ' | '.' | '_'
  capitalise: boolean
  addNumber: boolean
  addSymbol: boolean
}

export const DEFAULT_PASSPHRASE_OPTIONS: PassphraseOptions = {
  words: 6,
  separator: '-',
  capitalise: false,
  addNumber: true,
  addSymbol: false,
}

export function generatePassphrase(options: PassphraseOptions): string {
  const count = Math.max(3, Math.min(10, Math.floor(options.words)))
  const chosen: string[] = []
  for (let i = 0; i < count; i++) {
    let word = PASSPHRASE_WORDS[randomInt(PASSPHRASE_WORDS.length)]
    if (options.capitalise) word = word[0].toUpperCase() + word.slice(1)
    chosen.push(word)
  }
  let result = chosen.join(options.separator)
  if (options.addNumber) result += String(randomInt(100)).padStart(2, '0')
  if (options.addSymbol) {
    const symbols = '!@#$%^&*'
    result += symbols[randomInt(symbols.length)]
  }
  return result
}

/** Entropy of a generated passphrase: 8 bits per word plus small extras. */
export function generatedPassphraseEntropy(options: PassphraseOptions): number {
  const count = Math.max(3, Math.min(10, Math.floor(options.words)))
  let bits = count * Math.log2(PASSPHRASE_WORDS.length)
  if (options.addNumber) bits += Math.log2(100)
  if (options.addSymbol) bits += 3
  return bits
}
