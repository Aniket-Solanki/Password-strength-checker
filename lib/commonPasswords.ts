// Small built-in list of very common passwords, checked locally in the
// browser. This is deliberately a short list (a few hundred entries), not a
// breach database: "not on this list" does NOT mean a password has never
// leaked. Nothing is sent anywhere to perform this check.

export const COMMON_PASSWORDS: readonly string[] = [
  '123456', 'password', '12345678', 'qwerty', '123456789', '12345', '1234',
  '111111', '1234567', 'dragon', '123123', 'baseball', 'abc123', 'football',
  'monkey', 'letmein', '696969', 'shadow', 'master', '666666', 'qwertyuiop',
  '123321', 'mustang', '1234567890', 'michael', '654321', 'superman',
  '1qaz2wsx', '7777777', '121212', '000000', 'qazwsx', '123qwe', 'killer',
  'trustno1', 'jordan', 'jennifer', 'zxcvbnm', 'asdfgh', 'hunter', 'buster',
  'soccer', 'harley', 'batman', 'andrew', 'tigger', 'sunshine', 'iloveyou',
  '2000', 'charlie', 'robert', 'thomas', 'hockey', 'ranger', 'starwars',
  '112233', 'george', 'computer', 'michelle', 'jessica', 'pepper', '1111',
  'zxcvbn', '555555', '11111111', '131313', 'freedom', '777777', 'pass',
  'maggie', '159753', 'aaaaaa', 'ginger', 'princess', 'joshua', 'cheese',
  'amanda', 'summer', 'love', 'ashley', '6969', 'nicole', 'chelsea',
  'biteme', 'matthew', 'access', 'yankees', '987654321', 'dallas', 'austin',
  'thunder', 'taylor', 'matrix', 'mom', 'monitor', 'login', 'admin',
  'welcome', 'solo', 'passw0rd', 'flower', 'hottie', 'loveme', 'zaq1zaq1',
  'hello', 'freepass', 'whatever', 'qwerty123', 'password123', 'admin123',
  '123456a', '123456789a', 'iloveyou1', 'sunshine1', 'football1',
  'baseball1', 'superman1', 'charlie1', 'aa123456', 'donald', 'password1',
  'qwerty1', '123qweasd', 'zxcvbnm123', 'asdfghjkl', '1q2w3e4r', '1q2w3e',
  'q1w2e3r4', 'qwe123', 'qweasdzxc', 'abcd1234', 'aaaa1111', 'abc1234',
  'p@ssw0rd', 'p@ssword', 'pass123', 'pass1234', 'test123', 'test1234',
  'guest123', 'user123', 'root123', 'admin@123', 'changeme', 'default',
  'secret', 'secret123', 'abcd', 'abcd123', 'a123456', 'a1234567',
  '123456789q', '987654', '87654321', '7654321', '123654', '147258',
  '159357', '102030', '11223344', '12121212', '12344321', '12341234',
  '111222', '123789', '123000', '5201314', 'india123', 'india', 'cricket',
  'cricket123', 'sachin', 'sachin123', 'virat123', 'dhoni123', 'rohit123',
  'delhi123', 'mumbai123', 'bharat123', 'hindustan', 'jaishree', 'krishna',
  'krishna123', 'shiva123', 'ganesh123', 'ram123', 'hanuman', 'omnamah',
  'iloveyou2', 'iloveyou123', 'baby123', 'sweet123', 'angel123', 'cutie123',
  'happy123', 'smile123', 'friend123', 'family123', 'mother123',
  'naruto123', 'pokemon123', 'spiderman', 'ironman', 'avengers', 'marvel123',
  'instagram', 'facebook', 'whatsapp', 'youtube123', 'google123',
  'samsung123', 'iphone123', 'apple123', 'mango123', 'chocolate',
  'coffee123', 'guitar123', 'music123', 'dance123', 'party123',
  'winner123', 'champion', 'golden123', 'diamond123', 'lucky123',
  'fortune123', 'money123', 'rich123', 'power123', 'super123', 'hero123',
  'tiger123', 'lion123', 'eagle123', 'wolf123', 'cobra123', 'panther123',
  'thunder123', 'storm123', 'ocean123', 'river123', 'forest123',
  'school123', 'college123', 'student123', 'teacher123', 'computer123',
  'internet123', 'welcome123', 'hello123', 'master123', 'shadow123',
  'dragon123', 'monkey123', 'princess123', 'sunshine123', 'football123',
  'baseball123', 'superman123', 'batman123', 'starwars123', 'freedom123',
  'victory123', 'success123', 'dream123', 'magic123', 'crystal123',
  'silver123', 'winter123', 'summer123', 'monsoon123', 'flower123',
  'lotus123', 'rose123', 'banana123', 'orange123', 'pizza123',
  'qwertyuiop123', 'asdf1234', 'zxcv1234', 'qaz123', 'wsx123',
  '12345678910', '0987654321', '0123456789', '1234567891', '1111111111',
  '00000000', '999999', '888888', '77777777', '66666666', '55555555',
  '444444', '333333', '222222', '123123123', '1122334455', '10203040',
]

const COMMON_SET = new Set(COMMON_PASSWORDS)

/** Undo common leetspeak substitutions so "P@ssw0rd" matches "password". */
export function normalizeLeet(value: string): string {
  return value
    .toLowerCase()
    .replace(/@/g, 'a')
    .replace(/\$/g, 's')
    .replace(/0/g, 'o')
    .replace(/1/g, 'i')
    .replace(/3/g, 'e')
    .replace(/4/g, 'a')
    .replace(/5/g, 's')
    .replace(/7/g, 't')
    .replace(/!/g, 'i')
}

/** True when the password (or its leet-normalised form) is on the list. */
export function isCommonPassword(password: string): boolean {
  const lower = password.toLowerCase()
  return COMMON_SET.has(lower) || COMMON_SET.has(normalizeLeet(password))
}

/** A longer common password contained inside this one, if any. */
export function containedCommonPassword(password: string): string | null {
  const lower = password.toLowerCase()
  const normalized = normalizeLeet(password)
  for (const common of COMMON_PASSWORDS) {
    if (common.length < 6) continue
    if (lower !== common && (lower.includes(common) || normalized.includes(common))) {
      return common
    }
  }
  return null
}

// Common words (English + names/places common in India) used for dictionary
// pattern detection. Minimum length 4 to limit false positives.
export const DICTIONARY_WORDS: readonly string[] = [
  'password', 'welcome', 'admin', 'secret', 'master', 'shadow', 'sunshine',
  'princess', 'monkey', 'dragon', 'football', 'baseball', 'superman',
  'batman', 'spiderman', 'pokemon', 'naruto', 'cricket', 'sachin', 'virat',
  'dhoni', 'india', 'bharat', 'delhi', 'mumbai', 'kolkata', 'chennai',
  'bangalore', 'hyderabad', 'pune', 'jaipur', 'gujarat', 'vadodara',
  'ahmedabad', 'love', 'lovely', 'happy', 'smile', 'sweet', 'honey',
  'angel', 'baby', 'cutie', 'beauty', 'summer', 'winter', 'monsoon',
  'flower', 'rose', 'lotus', 'tiger', 'lion', 'eagle', 'falcon', 'wolf',
  'cobra', 'panther', 'thunder', 'lightning', 'storm', 'ocean', 'river',
  'mountain', 'forest', 'garden', 'school', 'college', 'student',
  'teacher', 'computer', 'internet', 'google', 'youtube', 'instagram',
  'facebook', 'whatsapp', 'samsung', 'iphone', 'apple', 'mango', 'banana',
  'orange', 'chocolate', 'coffee', 'pizza', 'music', 'guitar', 'dance',
  'party', 'friend', 'family', 'mother', 'father', 'sister', 'brother',
  'prince', 'queen', 'king', 'star', 'moonlight', 'dream', 'magic',
  'power', 'super', 'hero', 'champion', 'winner', 'golden', 'silver',
  'diamond', 'crystal', 'freedom', 'victory', 'success', 'money', 'rich',
  'lucky', 'fortune', 'blessing', 'krishna', 'shiva', 'ganesh', 'hanuman',
  'hello', 'cheese', 'ginger', 'pepper', 'tigger', 'buster', 'hunter',
  'ranger', 'hockey', 'soccer', 'tennis', 'mustang', 'killer', 'matrix',
  'charlie', 'jessica', 'michael', 'jennifer', 'andrew', 'joshua',
  'matthew', 'robert', 'thomas', 'george', 'taylor', 'austin', 'dallas',
  'harley', 'maggie', 'amanda', 'ashley', 'nicole', 'chelsea', 'michelle',
  'jordan', 'yankees', 'starwars', 'avengers', 'marvel', 'ironman',
  'sunset', 'sunrise', 'rainbow', 'butterfly', 'sparrow', 'peacock',
  'elephant', 'horse', 'rabbit', 'turtle', 'dolphin', 'shark', 'whale',
]
