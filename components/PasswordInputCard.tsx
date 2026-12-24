'use client'

import { useState } from 'react'
import { Check, Copy, Eye, EyeOff, Trash2 } from 'lucide-react'

interface PasswordInputCardProps {
  password: string
  onPasswordChange: (value: string) => void
  visible: boolean
  onVisibleChange: (visible: boolean) => void
}

const EXAMPLES: Array<{ label: string; value: string }> = [
  { label: 'Weak example', value: 'sunshine2024' },
  { label: 'Keyboard example', value: 'qwerty123' },
  { label: 'Passphrase example', value: 'anchor-tulip-reef-velvet-otter-42' },
]

export function PasswordInputCard({
  password,
  onPasswordChange,
  visible,
  onVisibleChange,
}: PasswordInputCardProps) {
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(password)
      setCopied(true)
      setCopyError(false)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopyError(true)
    }
  }

  return (
    <div className="card p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label htmlFor="password-input" className="card-title">
          Type or paste a password to analyse
        </label>
        <span className="border-2 border-border-strong bg-accent px-2.5 py-1 font-mono text-[11px] font-semibold tracking-[0.16em] text-accent-foreground uppercase">
          Local only
        </span>
      </div>
      <p id="password-input-help" className="mt-1 text-sm leading-relaxed text-muted-foreground">
        Analysis happens on this device only. Prefer an example or a generated
        password over one you actually use.
      </p>
      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
        <input
          id="password-input"
          type={visible ? 'text' : 'password'}
          value={password}
          onChange={(event) => onPasswordChange(event.target.value)}
          placeholder="e.g. try an example below"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          aria-describedby="password-input-help"
          className="input-field min-w-0 flex-1 font-mono text-base sm:text-lg"
        />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => onVisibleChange(!visible)}
            aria-pressed={visible}
            className="btn-rect btn-rect-ghost flex-1 px-4 py-2.5 sm:flex-none"
          >
            {visible ? <EyeOff className="h-4 w-4" aria-hidden /> : <Eye className="h-4 w-4" aria-hidden />}
            {visible ? 'Hide' : 'Show'}
          </button>
          <button
            type="button"
            onClick={copy}
            disabled={password.length === 0}
            className="btn-rect btn-rect-ghost px-4 py-2.5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={() => onPasswordChange('')}
            disabled={password.length === 0}
            className="btn-rect btn-rect-ghost px-4 py-2.5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" aria-hidden />
            Clear
          </button>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
        <span aria-live="polite">
          {password.length === 0
            ? 'Nothing typed yet.'
            : `${password.length} character${password.length === 1 ? '' : 's'}`}
        </span>
        {copyError ? (
          <span role="alert" className="font-sans text-sm font-medium tracking-normal text-danger normal-case">
            Copy was blocked by the browser. Select the text and copy manually.
          </span>
        ) : null}
      </div>
      <div className="mt-5 flex flex-wrap items-center gap-2 border-t-2 border-border pt-5">
        <span className="data-label mr-1">Examples /</span>
        {EXAMPLES.map((example) => (
          <button
            key={example.label}
            type="button"
            onClick={() => onPasswordChange(example.value)}
            className="rounded-none border-2 border-border px-3.5 py-2 font-mono text-[11px] font-semibold tracking-[0.12em] text-foreground uppercase transition-colors duration-150 hover:border-border-strong hover:bg-accent hover:text-accent-foreground"
          >
            {example.label}
          </button>
        ))}
      </div>
    </div>
  )
}
