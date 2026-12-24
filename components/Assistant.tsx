'use client'

import { useEffect, useRef, useState } from 'react'
import { MessageCircleQuestion, RotateCcw, Send, Trash2, X } from 'lucide-react'
import { SUGGESTED_PROMPTS } from '@/lib/assistant/offline'
import { Markdown } from './Markdown'

interface Message {
  role: 'user' | 'assistant'
  content: string
  source?: string
}

const WELCOME: Message = {
  role: 'assistant',
  content:
    'Hello — I can explain the scoring, help you generate a strong password, or walk through MFA, phishing, OTP/UPI scams and hacked-account recovery.\n\n**Never paste a real password, OTP or PIN here.** Use the checker in [section 01](#check) for passwords; it never sends them anywhere.',
  source: 'offline',
}

export function Assistant() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([WELCOME])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    // Keep the welcome message readable on open; follow the tail only
    // once a real conversation exists.
    el.scrollTop = messages.length <= 1 && !busy ? 0 : el.scrollHeight
  }, [messages, busy, open])

  const send = async (rawText: string, base: Message[] = messages) => {
    const text = rawText.trim()
    if (!text || busy) return
    const nextMessages: Message[] = [...base, { role: 'user', content: text }]
    setMessages(nextMessages)
    setInput('')
    setError(null)
    setBusy(true)
    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages
            .filter((m) => m !== WELCOME)
            .slice(-12)
            .map(({ role, content }) => ({ role, content })),
        }),
      })
      if (!response.ok) throw new Error(`Request failed (${response.status})`)
      const data = (await response.json()) as { reply?: string; source?: string }
      if (!data.reply) throw new Error('Empty reply')
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply as string, source: data.source },
      ])
    } catch {
      setError('The assistant could not answer just now. Check your connection and retry.')
    } finally {
      setBusy(false)
    }
  }

  const retry = () => {
    const lastUser = [...messages].reverse().find((m) => m.role === 'user')
    if (!lastUser) return
    const base = messages.slice(0, messages.lastIndexOf(lastUser))
    void send(lastUser.content, base)
  }

  const clear = () => {
    setMessages([WELCOME])
    setError(null)
    setInput('')
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open the help assistant"
        className="fixed right-4 bottom-4 z-50 inline-flex items-center gap-2.5 rounded-none border-2 border-border-strong bg-accent px-5 py-3.5 font-mono text-[11px] font-semibold tracking-[0.16em] text-accent-foreground uppercase transition-colors duration-150 hover:bg-foreground hover:text-background sm:right-6 sm:bottom-6"
      >
        <MessageCircleQuestion className="h-5 w-5" aria-hidden />
        Ask for help
      </button>
    )
  }

  return (
    <section
      aria-label="Help assistant"
      className="fixed inset-x-0 bottom-0 z-50 flex max-h-[88svh] flex-col rounded-none border-2 border-border-strong bg-card sm:inset-x-auto sm:right-6 sm:bottom-6 sm:h-[min(640px,calc(100svh-3rem))] sm:w-[400px]"
    >
      <header className="flex items-center justify-between gap-3 border-b-2 border-border-strong bg-foreground px-5 py-4 text-background">
        <div>
          <p className="font-mono text-[10px] font-semibold tracking-[0.22em] uppercase">Assistant / session only</p>
          <h2 className="mt-1 font-heading text-base font-bold tracking-[-0.02em] uppercase">Help assistant</h2>
          <p className="mt-0.5 text-xs text-background/75">
            Session only — nothing is stored. Never paste a real password.
          </p>
        </div>
        <div className="flex shrink-0 gap-1.5">
          <button
            type="button"
            onClick={clear}
            aria-label="Clear conversation"
            className="flex h-9 w-9 items-center justify-center rounded-none border-2 border-background/50 text-background transition-colors duration-150 hover:border-background hover:bg-accent hover:text-accent-foreground"
          >
            <Trash2 className="h-4 w-4" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close assistant"
            className="flex h-9 w-9 items-center justify-center rounded-none border-2 border-background/50 text-background transition-colors duration-150 hover:border-background hover:bg-accent hover:text-accent-foreground"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        </div>
      </header>

      <div ref={scrollRef} className="min-h-0 flex-1 space-y-4 overflow-y-auto px-5 py-4">
        {messages.map((message, index) =>
          message.role === 'user' ? (
            <div key={index} className="flex justify-end">
              <p className="max-w-[85%] rounded-none border-2 border-border-strong bg-accent px-4 py-2.5 text-sm leading-relaxed font-medium break-words text-accent-foreground">
                {message.content}
              </p>
            </div>
          ) : (
            <div key={index} className="max-w-[92%]">
              <div className="rounded-none border border-border border-l-4 border-l-accent bg-surface px-4 py-3">
                <Markdown text={message.content} />
              </div>
              {message.source === 'offline' ? (
                <p className="mt-1.5 font-mono text-[10px] font-semibold tracking-[0.18em] text-muted-foreground uppercase">Offline guidance</p>
              ) : null}
            </div>
          ),
        )}
        {busy ? (
          <div aria-live="polite" className="flex items-center gap-2 text-sm text-muted-foreground">
            <span className="flex gap-1" aria-hidden>
              <span className="typing-dot h-2 w-2 rounded-none border border-border-strong bg-accent" />
              <span className="typing-dot h-2 w-2 rounded-none border border-border-strong bg-accent" />
              <span className="typing-dot h-2 w-2 rounded-none border border-border-strong bg-accent" />
            </span>
            Thinking…
          </div>
        ) : null}
        {error ? (
          <div role="alert" className="rounded-none border-2 border-danger bg-danger-surface px-4 py-3 text-sm text-danger">
            <p>{error}</p>
            <button
              type="button"
              onClick={retry}
              className="mt-2 inline-flex items-center gap-1.5 rounded-none border-2 border-danger px-4 py-1.5 font-mono text-[11px] font-semibold tracking-[0.14em] uppercase transition-colors duration-150 hover:bg-danger hover:text-background"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />
              Retry
            </button>
          </div>
        ) : null}
      </div>

      {messages.length <= 1 ? (
        <div className="flex flex-wrap gap-1.5 border-t border-border px-5 py-3">
          {SUGGESTED_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void send(prompt)}
              disabled={busy}
              className="rounded-none border-2 border-border px-3 py-2 text-left font-mono text-[11px] font-semibold tracking-[0.06em] text-foreground uppercase transition-colors duration-150 hover:border-border-strong hover:bg-accent hover:text-accent-foreground disabled:opacity-50"
            >
              {prompt}
            </button>
          ))}
        </div>
      ) : null}

      <form
        className="flex items-stretch gap-2 border-t-2 border-border-strong px-4 py-3"
        onSubmit={(event) => {
          event.preventDefault()
          void send(input)
        }}
      >
        <label htmlFor="assistant-input" className="sr-only">
          Ask about passwords or this site. Never paste a real password.
        </label>
        <input
          id="assistant-input"
          ref={inputRef}
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="Ask — never paste a real password"
          maxLength={2000}
          autoComplete="off"
          className="input-field min-w-0 flex-1 px-3.5 py-2.5 font-sans text-sm"
        />
        <button
          type="submit"
          disabled={busy || input.trim().length === 0}
          aria-label="Send question"
          className="flex w-12 shrink-0 items-center justify-center rounded-none border-2 border-border-strong bg-foreground text-background transition-colors duration-150 hover:bg-accent hover:text-accent-foreground disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Send className="h-5 w-5" aria-hidden />
        </button>
      </form>
    </section>
  )
}
