'use client'

import { Dialog } from './dialog'
import { useState } from 'react'

/**
 * Zeigt ein neu erzeugtes Passwort einmalig an.
 * Es steht nirgends sonst im Klartext, also muss es hier notiert werden.
 */
export function PasswordModal({
  username,
  password,
  isNew,
  onClose,
}: {
  username: string
  password: string
  isNew: boolean
  onClose: () => void
}) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    try {
      await navigator.clipboard.writeText(password)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    } catch {
      alert('Kopieren nicht möglich. Bitte das Passwort von Hand notieren.')
    }
  }

  return (
    <Dialog label={isNew ? 'Benutzer angelegt' : 'Passwort zurückgesetzt'} className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded w-full max-w-md">
        <div className="px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 text-sm font-bold">
          {isNew ? 'Benutzer angelegt' : 'Passwort zurückgesetzt'}
        </div>

        <div className="px-5 py-4 space-y-3">
          <div className="text-sm text-neutral-700 dark:text-neutral-300">
            Neues Passwort für <span className="font-mono font-bold">{username}</span>:
          </div>

          <div className="flex gap-2">
            <code className="flex-1 min-w-0 break-all border border-neutral-300 dark:border-neutral-700 rounded px-3 py-2 font-mono text-sm bg-neutral-100 dark:bg-neutral-800">
              {password}
            </code>
            <button type="button" onClick={copy} className="btn-secondary shrink-0">
              {copied ? 'Kopiert' : 'Kopieren'}
            </button>
          </div>

          <div className="text-xs text-neutral-600 dark:text-neutral-400">
            Dieses Passwort wird nur jetzt angezeigt und lässt sich später nicht mehr auslesen. Gib
            es dem Nutzer weiter. Beim nächsten Anmelden muss er es selbst ändern.
          </div>
        </div>

        <div className="flex justify-end px-5 py-4 border-t border-neutral-200 dark:border-neutral-800">
          <button type="button" onClick={onClose} className="btn-primary">
            Erledigt
          </button>
        </div>
      </div>
    </Dialog>
  )
}
