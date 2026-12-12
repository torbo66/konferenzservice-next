'use client'

import { Dialog } from './dialog'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

const WARN_SECONDS = 60
const STORAGE_KEY = 'ks_last_activity'
const ACTIVITY_EVENTS = ['mousedown', 'mousemove', 'keydown', 'touchstart', 'scroll', 'click'] as const

function readShared(): number | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return v ? parseInt(v, 10) : null
  } catch {
    return null
  }
}

function writeShared(ts: number) {
  try {
    localStorage.setItem(STORAGE_KEY, String(ts))
  } catch {
    // Speicher nicht verfügbar: nur lokale Zeit nutzen
  }
}

/**
 * Meldet nach `timeoutMinutes` ohne Aktivität automatisch ab.
 * Eine Minute vorher erscheint ein Hinweis mit Restzeit.
 * Mehrere Tabs teilen sich den Zeitstempel der letzten Aktivität.
 */
export function IdleLogout({ timeoutMinutes }: { timeoutMinutes: number }) {
  const router = useRouter()
  const lastActivity = useRef(0)
  const loggingOut = useRef(false)
  const [remaining, setRemaining] = useState<number | null>(null)

  const timeoutMs = Math.max(1, timeoutMinutes) * 60 * 1000

  const touch = useCallback(() => {
    if (loggingOut.current) return
    const now = Date.now()
    lastActivity.current = now
    writeShared(now)
    setRemaining(null)
  }, [])

  useEffect(() => {
    const supabase = createClient()
    lastActivity.current = Date.now()
    writeShared(lastActivity.current)

    async function logout() {
      if (loggingOut.current) return
      loggingOut.current = true
      try {
        await supabase.auth.signOut()
      } finally {
        router.push('/login')
        router.refresh()
      }
    }

    function check() {
      // Ohne Verbindung nicht abmelden: Neuanmelden waere unmoeglich und
      // die Sitzung laesst sich ohnehin nicht sauber beenden.
      if (!navigator.onLine) {
        lastActivity.current = Date.now()
        writeShared(lastActivity.current)
        setRemaining(null)
        return
      }
      const shared = readShared()
      const last = Math.max(lastActivity.current, shared ?? 0)
      const left = last + timeoutMs - Date.now()
      if (left <= 0) {
        void logout()
      } else if (left <= WARN_SECONDS * 1000) {
        setRemaining(Math.ceil(left / 1000))
      } else {
        setRemaining(null)
      }
    }

    let lastMove = 0
    function onActivity() {
      const now = Date.now()
      if (now - lastMove < 1000) return
      lastMove = now
      // Hinweis offen: nur der Button verlängert die Sitzung
      if (lastActivity.current + timeoutMs - now <= WARN_SECONDS * 1000) return
      lastActivity.current = now
      writeShared(now)
    }

    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, onActivity, { passive: true }))
    document.addEventListener('visibilitychange', check)
    window.addEventListener('online', touch)
    const id = window.setInterval(check, 1000)
    check()

    return () => {
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, onActivity))
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('online', touch)
      window.clearInterval(id)
    }
  }, [router, timeoutMs, touch])

  if (remaining === null) return null

  return (
    <Dialog role="alertdialog" label="Sitzung läuft ab" onClose={touch} className="fixed inset-0 bg-black/60 flex items-center justify-center z-[60] p-4 print:hidden">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded w-full max-w-sm p-5">
        <div className="text-sm font-bold mb-2">Sitzung läuft ab</div>
        <p className="text-sm text-neutral-700 dark:text-neutral-300 mb-4">
          Du wirst in {remaining} {remaining === 1 ? 'Sekunde' : 'Sekunden'} wegen Inaktivität abgemeldet.
        </p>
        <button onClick={touch} className="btn-primary w-full">
          Angemeldet bleiben
        </button>
      </div>
    </Dialog>
  )
}
