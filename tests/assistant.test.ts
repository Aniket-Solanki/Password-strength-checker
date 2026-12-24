import { describe, expect, it, vi } from 'vitest'
import { OFFLINE_FALLBACK, offlineAnswer } from '@/lib/assistant/offline'
import {
  getAssistantReply,
  providerChain,
  validateMessages,
  type ChatMessage,
} from '@/lib/assistant/providers'

describe('offline answers', () => {
  it('answers scoring, privacy, MFA, OTP and hacked-account questions', () => {
    expect(offlineAnswer('How does the scoring work?')).toMatch(/entropy/i)
    expect(offlineAnswer('Is my password sent anywhere?')).toMatch(/never leaves/i)
    expect(offlineAnswer('What is two-factor authentication?')).toMatch(/authenticator/i)
    expect(offlineAnswer('I got an OTP I did not ask for')).toMatch(/never share an otp/i)
    expect(offlineAnswer('Someone may have hacked my account')).toMatch(/secure your email/i)
    expect(offlineAnswer('How do I use the generator?')).toMatch(/section 03/i)
    expect(offlineAnswer('What about passkeys?')).toMatch(/phishing/i)
    expect(offlineAnswer('Tell me about backups')).toMatch(/3-2-1/)
  })

  it('warns against pasting real passwords', () => {
    expect(offlineAnswer('hello')).toMatch(/do not paste a real password/i)
  })

  it('falls back with a topic list for unknown questions', () => {
    expect(offlineAnswer('what is the capital of France')).toBe(OFFLINE_FALLBACK)
  })

  it('does not match short keywords inside other words', () => {
    // "this" contains "hi" but is not a greeting
    expect(offlineAnswer('this thing is confusing')).toBe(OFFLINE_FALLBACK)
  })
})

describe('provider chain order', () => {
  it('is empty with no keys (pure offline)', () => {
    expect(providerChain({})).toHaveLength(0)
  })

  it('orders NVIDIA primary, NVIDIA fallback, then OpenRouter', () => {
    const chain = providerChain({ NVIDIA_API_KEY: 'n', OPENROUTER_API_KEY: 'o' })
    expect(chain.map((p) => p.model)).toEqual([
      'nvidia/nemotron-3-ultra-550b-a55b',
      'meta/llama-3.1-8b-instruct',
      'openrouter/free',
    ])
    expect(chain[0].url).toContain('integrate.api.nvidia.com')
    expect(chain[2].url).toContain('openrouter.ai')
  })

  it('works with only one key configured', () => {
    expect(providerChain({ OPENROUTER_API_KEY: 'o' }).map((p) => p.id)).toEqual([
      'openrouter',
    ])
    expect(providerChain({ NVIDIA_API_KEY: 'n' })).toHaveLength(2)
  })
})

describe('getAssistantReply', () => {
  const messages: ChatMessage[] = [{ role: 'user', content: 'What is MFA?' }]

  it('answers offline with no keys and makes no network calls', async () => {
    const fetchFn = vi.fn()
    const result = await getAssistantReply(messages, {}, fetchFn as never)
    expect(result.source).toBe('offline')
    expect(result.reply).toMatch(/two-factor/i)
    expect(fetchFn).not.toHaveBeenCalled()
  })

  it('uses the first provider that succeeds', async () => {
    const fetchFn = vi.fn(async () => ({
      ok: true,
      json: async () => ({ choices: [{ message: { content: 'Provider answer' } }] }),
    }))
    const result = await getAssistantReply(
      messages,
      { NVIDIA_API_KEY: 'n', OPENROUTER_API_KEY: 'o' },
      fetchFn as never,
    )
    expect(result).toEqual({ reply: 'Provider answer', source: 'nvidia-primary' })
    expect(fetchFn).toHaveBeenCalledTimes(1)
  })

  it('falls through providers in order, one attempt each, then offline', async () => {
    const fetchFn = vi.fn(async () => {
      throw new Error('down')
    })
    const result = await getAssistantReply(
      messages,
      { NVIDIA_API_KEY: 'n', OPENROUTER_API_KEY: 'o' },
      fetchFn as never,
    )
    expect(fetchFn).toHaveBeenCalledTimes(3)
    expect(result.source).toBe('offline')
  })

  it('sends the system prompt and never logs keys into the body', async () => {
    let body = ''
    const fetchFn = vi.fn(async (_url: string, init: { body: string }) => {
      body = init.body
      return {
        ok: true,
        json: async () => ({ choices: [{ message: { content: 'ok' } }] }),
      }
    })
    await getAssistantReply(messages, { NVIDIA_API_KEY: 'secret-key' }, fetchFn as never)
    expect(body).toContain('NEVER ask the user to share their password')
    expect(body).not.toContain('secret-key')
  })
})

describe('validateMessages', () => {
  it('accepts a valid conversation ending with the user', () => {
    expect(
      validateMessages([
        { role: 'user', content: 'hi' },
        { role: 'assistant', content: 'hello' },
        { role: 'user', content: 'what is MFA?' },
      ]),
    ).toHaveLength(3)
  })

  it('rejects malformed input', () => {
    expect(validateMessages(null)).toBeNull()
    expect(validateMessages([])).toBeNull()
    expect(validateMessages([{ role: 'system', content: 'x' }])).toBeNull()
    expect(validateMessages([{ role: 'assistant', content: 'x' }])).toBeNull()
    expect(validateMessages([{ role: 'user', content: '' }])).toBeNull()
    expect(validateMessages([{ role: 'user', content: 'x'.repeat(2001) }])).toBeNull()
    expect(
      validateMessages(Array.from({ length: 21 }, () => ({ role: 'user', content: 'x' }))),
    ).toBeNull()
  })
})
