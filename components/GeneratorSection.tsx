'use client'

import { useState } from 'react'
import { ArrowUp, Check, Copy, RefreshCw } from 'lucide-react'
import {
  DEFAULT_PASSPHRASE_OPTIONS,
  DEFAULT_PASSWORD_OPTIONS,
  generatePassphrase,
  generatePassword,
  generatedPassphraseEntropy,
  generatedPasswordEntropy,
  type PassphraseOptions,
  type PasswordOptions,
} from '@/lib/generator'

interface GeneratorSectionProps {
  onUseInChecker: (value: string) => void
}

type Mode = 'password' | 'passphrase'

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string
  checked: boolean
  onChange: (checked: boolean) => void
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 rounded-none border-2 border-border px-3.5 py-2.5 font-mono text-[11px] font-semibold tracking-[0.1em] text-foreground uppercase transition-colors duration-150 hover:border-border-strong has-checked:border-border-strong has-checked:bg-accent has-checked:text-accent-foreground">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-4 w-4 shrink-0"
      />
      {label}
    </label>
  )
}

export function GeneratorSection({ onUseInChecker }: GeneratorSectionProps) {
  const [mode, setMode] = useState<Mode>('password')
  const [passwordOptions, setPasswordOptions] = useState<PasswordOptions>(DEFAULT_PASSWORD_OPTIONS)
  const [passphraseOptions, setPassphraseOptions] =
    useState<PassphraseOptions>(DEFAULT_PASSPHRASE_OPTIONS)
  const [generated, setGenerated] = useState(() =>
    generatePassword(DEFAULT_PASSWORD_OPTIONS),
  )
  const [copied, setCopied] = useState(false)
  const [copyError, setCopyError] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Regenerate immediately whenever mode or options change, so the box is
  // never stale relative to the controls.
  const regenerate = (
    nextMode: Mode = mode,
    nextPassword: PasswordOptions = passwordOptions,
    nextPassphrase: PassphraseOptions = passphraseOptions,
  ) => {
    try {
      setGenerated(
        nextMode === 'password'
          ? generatePassword(nextPassword)
          : generatePassphrase(nextPassphrase),
      )
      setError(null)
      setCopied(false)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate. Check the options.')
    }
  }

  const updateMode = (nextMode: Mode) => {
    setMode(nextMode)
    regenerate(nextMode)
  }
  const updatePasswordOptions = (next: PasswordOptions) => {
    setPasswordOptions(next)
    regenerate(mode, next)
  }
  const updatePassphraseOptions = (next: PassphraseOptions) => {
    setPassphraseOptions(next)
    regenerate(mode, passwordOptions, next)
  }

  const entropy =
    mode === 'password'
      ? generatedPasswordEntropy(passwordOptions)
      : generatedPassphraseEntropy(passphraseOptions)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(generated)
      setCopied(true)
      setCopyError(false)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopyError(true)
    }
  }

  const noClassSelected =
    mode === 'password' &&
    !passwordOptions.lowercase &&
    !passwordOptions.uppercase &&
    !passwordOptions.numbers &&
    !passwordOptions.symbols

  return (
    <div className="card p-5 sm:p-6">
      <div role="tablist" aria-label="Generator mode" className="flex w-full max-w-xl border-2 border-border-strong">
        {(
          [
            { id: 'password', label: 'Random password' },
            { id: 'passphrase', label: 'Passphrase (words)' },
          ] as const
        ).map((tab, index) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={mode === tab.id}
            onClick={() => updateMode(tab.id)}
            className={`flex-1 rounded-none px-4 py-3 font-mono text-[11px] font-semibold tracking-[0.12em] uppercase transition-colors duration-150 ${index > 0 ? 'border-l-2 border-border-strong' : ''} ${
              mode === tab.id
                ? 'bg-foreground text-background'
                : 'bg-card text-foreground hover:bg-surface'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-5 border-2 border-border-strong bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="data-label">Generated on this device</p>
          <p className="border-2 border-border-strong bg-accent px-2 py-0.5 font-mono text-[11px] font-semibold tracking-[0.12em] text-accent-foreground uppercase">
            {entropy.toFixed(0)} bits
          </p>
        </div>
        <p
          aria-live="polite"
          suppressHydrationWarning
          className="mt-3 border-y-2 border-border py-3 font-mono text-lg font-semibold break-all text-foreground sm:text-xl"
        >
          {error ? '—' : generated}
        </p>
        <p className="mt-2 text-sm text-muted-foreground">
          About <strong className="text-foreground">{entropy.toFixed(0)} bits</strong> of entropy
          {mode === 'passphrase'
            ? ` (${passphraseOptions.words} words x 8 bits from the 256-word list${passphraseOptions.addNumber ? ', plus a 2-digit number' : ''}${passphraseOptions.addSymbol ? ', plus a symbol' : ''}).`
            : ` (${passwordOptions.length} characters from the selected pool).`}
        </p>
        {error ? (
          <p role="alert" className="mt-2 text-sm font-medium text-danger">
            {error}
          </p>
        ) : null}
        {copyError ? (
          <p role="alert" className="mt-2 text-sm font-medium text-danger">
            Copy was blocked by the browser. Select the text above and copy manually.
          </p>
        ) : null}
        <div className="mt-4 flex flex-wrap gap-2.5">
          <button type="button" onClick={() => regenerate()} className="btn-rect btn-rect-primary px-5 py-2.5">
            <RefreshCw className="h-4 w-4" aria-hidden />
            Generate new
          </button>
          <button
            type="button"
            onClick={copy}
            disabled={!generated || Boolean(error)}
            className="btn-rect btn-rect-outline px-5 py-2.5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {copied ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={() => onUseInChecker(generated)}
            disabled={!generated || Boolean(error)}
            className="btn-rect btn-rect-ghost px-5 py-2.5 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ArrowUp className="h-4 w-4" aria-hidden />
            Use in checker
          </button>
        </div>
      </div>

      {mode === 'password' ? (
        <div className="mt-6 space-y-5">
          <div>
            <label htmlFor="generator-length" className="flex items-baseline justify-between font-mono text-[11px] font-semibold tracking-[0.16em] text-foreground uppercase">
              Length
              <span className="border-2 border-border-strong bg-accent px-2 py-0.5 font-mono text-sm font-semibold tracking-normal text-accent-foreground normal-case">
                {passwordOptions.length} characters
              </span>
            </label>
            <input
              id="generator-length"
              type="range"
              min={8}
              max={64}
              value={passwordOptions.length}
              onChange={(event) =>
                updatePasswordOptions({ ...passwordOptions, length: Number(event.target.value) })
              }
              className="mt-3 w-full"
            />
            <p className="text-sm text-muted-foreground">16 or more is a good default.</p>
          </div>
          <fieldset>
            <legend className="font-mono text-[11px] font-semibold tracking-[0.16em] text-foreground uppercase">Character types</legend>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <Toggle
                label="Lowercase a-z"
                checked={passwordOptions.lowercase}
                onChange={(v) => updatePasswordOptions({ ...passwordOptions, lowercase: v })}
              />
              <Toggle
                label="Uppercase A-Z"
                checked={passwordOptions.uppercase}
                onChange={(v) => updatePasswordOptions({ ...passwordOptions, uppercase: v })}
              />
              <Toggle
                label="Numbers 0-9"
                checked={passwordOptions.numbers}
                onChange={(v) => updatePasswordOptions({ ...passwordOptions, numbers: v })}
              />
              <Toggle
                label="Symbols !@#"
                checked={passwordOptions.symbols}
                onChange={(v) => updatePasswordOptions({ ...passwordOptions, symbols: v })}
              />
              <Toggle
                label="Exclude look-alikes (l, 1, O, 0)"
                checked={passwordOptions.excludeAmbiguous}
                onChange={(v) => updatePasswordOptions({ ...passwordOptions, excludeAmbiguous: v })}
              />
            </div>
            {noClassSelected ? (
              <p role="alert" className="mt-2.5 text-sm font-medium text-danger">
                Select at least one character type to generate a password.
              </p>
            ) : null}
          </fieldset>
        </div>
      ) : (
        <div className="mt-6 space-y-5">
          <div>
            <label htmlFor="passphrase-words" className="flex items-baseline justify-between font-mono text-[11px] font-semibold tracking-[0.16em] text-foreground uppercase">
              Number of words
              <span className="border-2 border-border-strong bg-accent px-2 py-0.5 font-mono text-sm font-semibold tracking-normal text-accent-foreground normal-case">
                {passphraseOptions.words} words
              </span>
            </label>
            <input
              id="passphrase-words"
              type="range"
              min={3}
              max={10}
              value={passphraseOptions.words}
              onChange={(event) =>
                updatePassphraseOptions({ ...passphraseOptions, words: Number(event.target.value) })
              }
              className="mt-3 w-full"
            />
            <p className="text-sm text-muted-foreground">
              6 words is a reasonable minimum; 7-8 for email and banking.
            </p>
          </div>
          <div>
            <label htmlFor="passphrase-separator" className="font-mono text-[11px] font-semibold tracking-[0.16em] text-foreground uppercase">
              Separator
            </label>
            <select
              id="passphrase-separator"
              value={passphraseOptions.separator}
              onChange={(event) =>
                updatePassphraseOptions({
                  ...passphraseOptions,
                  separator: event.target.value as PassphraseOptions['separator'],
                })
              }
              className="input-field mt-2 max-w-xs"
            >
              <option value="-">Dash (-)</option>
              <option value=" ">Space</option>
              <option value=".">Dot (.)</option>
              <option value="_">Underscore (_)</option>
            </select>
          </div>
          <div className="flex flex-wrap gap-2">
            <Toggle
              label="Capitalise words"
              checked={passphraseOptions.capitalise}
              onChange={(v) => updatePassphraseOptions({ ...passphraseOptions, capitalise: v })}
            />
            <Toggle
              label="Add 2-digit number"
              checked={passphraseOptions.addNumber}
              onChange={(v) => updatePassphraseOptions({ ...passphraseOptions, addNumber: v })}
            />
            <Toggle
              label="Add a symbol"
              checked={passphraseOptions.addSymbol}
              onChange={(v) => updatePassphraseOptions({ ...passphraseOptions, addSymbol: v })}
            />
          </div>
        </div>
      )}

      <p className="mt-6 border-t-2 border-border pt-4 text-sm leading-relaxed text-muted-foreground">
        Randomness comes from <code className="font-mono text-foreground">crypto.getRandomValues</code>,
        the browser cryptographic random source — not <code className="font-mono text-foreground">Math.random</code>.
        Store the result in a password manager; do not reuse it across accounts.
      </p>
    </div>
  )
}
