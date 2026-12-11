'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

const MIN_LENGTH = 6

/**
 * Eigenes Passwort ändern, für alle Rollen.
 * Das aktuelle Passwort wird geprüft, damit an einem offenen Rechner
 * niemand Fremdes das Konto übernehmen kann.
 */
export function PasswordChangeSetting({ email }: { email: string }) {
  const supabase = createClient()
  const [current, setCurrent] = useState('')
  const [next, setNext] = useState('')
  const [repeat, setRepeat] = useState('')
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null)
  const [saving, setSaving] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setMessage(null)

    if (!email) {
      setMessage({ text: 'Keine E-Mail hinterlegt. Bitte beim Admin melden.', ok: false })
      return
    }
    if (next.length < MIN_LENGTH) {
      setMessage({ text: `Das neue Passwort braucht mindestens ${MIN_LENGTH} Zeichen.`, ok: false })
      return
    }
    if (next !== repeat) {
      setMessage({ text: 'Die beiden neuen Passwörter stimmen nicht überein.', ok: false })
      return
    }
    if (next === current) {
      setMessage({ text: 'Das neue Passwort ist dasselbe wie das alte.', ok: false })
      return
    }

    setSaving(true)
    try {
      const { error: checkError } = await supabase.auth.signInWithPassword({
        email,
        password: current,
      })
      if (checkError) {
        setMessage({ text: 'Das aktuelle Passwort stimmt nicht.', ok: false })
        return
      }

      const { error: updateError } = await supabase.auth.updateUser({ password: next })
      if (updateError) {
        setMessage({ text: 'Ändern fehlgeschlagen: ' + updateError.message, ok: false })
        return
      }

      // Kennzeichen "muss Passwort ändern" zurücksetzen, falls es gesetzt war
      await supabase.rpc('mark_password_changed')

      setCurrent('')
      setNext('')
      setRepeat('')
      setMessage({ text: 'Passwort geändert.', ok: true })
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="border border-neutral-200 dark:border-neutral-800 rounded">
      <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 text-xs font-mono uppercase text-lime-700 dark:text-lime-400">
        Passwort ändern
      </div>
      <form onSubmit={submit} className="p-4 space-y-3 max-w-xs">
        <Field label="Aktuelles Passwort" value={current} onChange={setCurrent} autoComplete="current-password" />
        <Field label="Neues Passwort" value={next} onChange={setNext} autoComplete="new-password" />
        <Field label="Neues Passwort wiederholen" value={repeat} onChange={setRepeat} autoComplete="new-password" />

        {message && (
          <div
            className={`text-xs font-mono ${
              message.ok ? 'text-lime-700 dark:text-lime-400' : 'text-red-600 dark:text-red-500'
            }`}
          >
            {message.text}
          </div>
        )}

        <button type="submit" className="btn-primary" disabled={saving}>
          {saving ? 'Speichern...' : 'Passwort ändern'}
        </button>
      </form>
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
  autoComplete,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  autoComplete: string
}) {
  return (
    <div>
      <label className="block text-xs uppercase tracking-wide text-neutral-500 dark:text-neutral-400 mb-1">
        {label}
      </label>
      <input
        type="password"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        className="input"
      />
    </div>
  )
}
