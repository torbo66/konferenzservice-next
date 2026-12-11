'use client'

import { useEffect, useState } from 'react'

/**
 * Zeigt oben einen Balken, solange das Gerät keine Verbindung hat.
 * Reine Anzeige. Gespeichert wird offline nach wie vor nichts.
 */
export function OfflineBanner() {
  const [offline, setOffline] = useState(false)

  useEffect(() => {
    function update() {
      setOffline(!navigator.onLine)
    }
    update()
    window.addEventListener('online', update)
    window.addEventListener('offline', update)
    return () => {
      window.removeEventListener('online', update)
      window.removeEventListener('offline', update)
    }
  }, [])

  if (!offline) return null

  return (
    <div
      role="status"
      className="fixed top-0 inset-x-0 z-[70] bg-amber-500 text-black text-sm text-center px-4 py-2 print:hidden"
    >
      Keine Verbindung. Änderungen werden gerade nicht gespeichert.
    </div>
  )
}
