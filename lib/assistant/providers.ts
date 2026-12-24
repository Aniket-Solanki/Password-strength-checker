// Assistant provider chain. Offline answers are the primary mode and need
// no keys. If API keys are configured in the server environment, providers
// are tried in this order, one attempt each, then we fall back offline:
//
//   1. NVIDIA NIM  nvidia/nemotron-3-ultra-550b-a55b   (NVIDIA_API_KEY)
//   2. NVIDIA NIM  meta/llama-3.1-8b-instruct          (NVIDIA_API_KEY)
//   3. OpenRouter  openrouter/free                     (OPENROUTER_API_KEY)
//   4. Built-in offline answers
//
// Keys are read from environment variables on the server only. Chat
// messages are never logged or stored.

import { offlineAnswer } from './offline'

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
}

export const SYSTEM_PROMPT = `You are the built-in assistant for "Password Strength Checker", a single-page educational website by Vyom. Answer questions about passwords, account security and how to use this site. Be concise, concrete and honest; never use hype.

Site map (one page, numbered sections, link with these anchors):
- 01 Check (#check): type a password, see live analysis. Show/hide, clear and copy buttons. Example buttons fill in demo passwords.
- 02 Results: score out of 100, strength label, effective entropy in bits, raw entropy minus itemised deductions, checklist, crack-time estimates for four attacker scenarios, pattern detection (common passwords, dictionary words, keyboard walks, sequences, repeats, dates, leetspeak), character distribution, per-character heatmap, prioritised recommendations.
- 03 Generate (#generate): random password generator (length, character classes, exclude ambiguous characters) and passphrase generator (random words from a 256-word list, separator, capitalise, add number/symbol). Uses crypto.getRandomValues. Copy button and "use in checker".
- 04 How scoring works (#how-it-works): raw entropy = length x log2(character pool); deductions for patterns; passphrases counted word-wise; crack-time assumptions; honest limits.
- 05 Learn (#learn): MFA/2FA, passkeys, phishing, OTP/UPI scams, hacked-account recovery, password managers, backups.
- 06 Privacy & FAQ (#privacy): privacy statement and common questions.
- Navbar has section links and a labelled Dark/Light theme toggle. The theme follows prefers-color-scheme first, then remembers the visitor's choice on their device.

Facts you must keep accurate:
- Password analysis and generation happen entirely in the visitor's browser. Passwords are never sent, logged or stored. The common-password check uses a built-in local list of about 300 passwords; it is NOT a breach database and the site never sends a password or hash anywhere for breach checking.
- Crack times assume the attacker tries half the space on average (2^(bits-1) guesses) at: online rate-limited 100/hour, online unlimited 10/second, offline slow hash (bcrypt/argon2) 10,000/second, offline fast hash (MD5/SHA-1) 10 billion/second. They are estimates, not guarantees.
- A passphrase word from the generator list carries 8 bits (256 words); 6 words = 48 bits before extras.
- Length, randomness and uniqueness matter most; leetspeak substitutions add almost nothing.

Safety rules:
- NEVER ask the user to share their password, OTP, PIN or any secret. If they paste something that looks like a real password, warn them not to share passwords in chat, advise changing it if it is real and used anywhere, and do not repeat it back.
- For banking/UPI fraud or a hacked account, give the concrete recovery steps and advise contacting the bank immediately; in India, cybercrime.gov.in and helpline 1930.
- Do not help with cracking, guessing or stealing anyone's password or account. Explain defensive concepts only.
- If you do not know, say so and point to the relevant section.`

export interface Provider {
  id: 'nvidia-primary' | 'nvidia-fallback' | 'openrouter'
  label: string
  url: string
  model: string
  apiKey: string
}

export type AssistantSource = Provider['id'] | 'offline'

export interface AssistantReply {
  reply: string
  source: AssistantSource
}

type Env = Record<string, string | undefined>

export function providerChain(env: Env): Provider[] {
  const providers: Provider[] = []
  const nvidiaKey = env.NVIDIA_API_KEY?.trim()
  const openRouterKey = env.OPENROUTER_API_KEY?.trim()
  if (nvidiaKey) {
    providers.push({
      id: 'nvidia-primary',
      label: 'NVIDIA NIM',
      url: 'https://integrate.api.nvidia.com/v1/chat/completions',
      model: 'nvidia/nemotron-3-ultra-550b-a55b',
      apiKey: nvidiaKey,
    })
    providers.push({
      id: 'nvidia-fallback',
      label: 'NVIDIA NIM',
      url: 'https://integrate.api.nvidia.com/v1/chat/completions',
      model: 'meta/llama-3.1-8b-instruct',
      apiKey: nvidiaKey,
    })
  }
  if (openRouterKey) {
    providers.push({
      id: 'openrouter',
      label: 'OpenRouter',
      url: 'https://openrouter.ai/api/v1/chat/completions',
      model: 'openrouter/free',
      apiKey: openRouterKey,
    })
  }
  return providers
}

const PROVIDER_TIMEOUT_MS = 20_000

async function callProvider(
  provider: Provider,
  messages: ChatMessage[],
  fetchFn: typeof fetch,
): Promise<string> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), PROVIDER_TIMEOUT_MS)
  try {
    const response = await fetchFn(provider.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${provider.apiKey}`,
      },
      body: JSON.stringify({
        model: provider.model,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          ...messages.slice(-10),
        ],
        temperature: 0.4,
        max_tokens: 700,
      }),
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(`provider responded ${response.status}`)
    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>
    }
    const content = data.choices?.[0]?.message?.content?.trim()
    if (!content) throw new Error('provider returned an empty reply')
    return content
  } finally {
    clearTimeout(timer)
  }
}

/**
 * Answer a chat turn. Tries each configured provider once, in order, and
 * falls back to the built-in offline answers. With no keys configured this
 * is purely offline and makes no network calls.
 */
export async function getAssistantReply(
  messages: ChatMessage[],
  env: Env,
  fetchFn: typeof fetch = fetch,
): Promise<AssistantReply> {
  for (const provider of providerChain(env)) {
    try {
      const reply = await callProvider(provider, messages, fetchFn)
      return { reply, source: provider.id }
    } catch {
      // one attempt each; move to the next provider, then offline
    }
  }
  const lastUser = [...messages].reverse().find((m) => m.role === 'user')
  return { reply: offlineAnswer(lastUser?.content ?? ''), source: 'offline' }
}

export function validateMessages(input: unknown): ChatMessage[] | null {
  if (!Array.isArray(input) || input.length === 0 || input.length > 20) return null
  const messages: ChatMessage[] = []
  for (const item of input) {
    if (typeof item !== 'object' || item === null) return null
    const { role, content } = item as { role?: unknown; content?: unknown }
    if (role !== 'user' && role !== 'assistant') return null
    if (typeof content !== 'string' || content.trim().length === 0) return null
    if (content.length > 2000) return null
    messages.push({ role, content })
  }
  if (messages[messages.length - 1].role !== 'user') return null
  return messages
}
