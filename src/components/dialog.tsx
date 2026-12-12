'use client'

import { useEffect, useRef } from 'react'

// Gemeinsame Hülle für alle Dialoge: Esc schließt, der Tab-Fokus bleibt im Fenster
// und springt danach dorthin zurück, wo er vorher war.
const stapel: HTMLElement[] = []
const FOKUSIERBAR =
  'button:not(:disabled), [href], input:not(:disabled):not([type=hidden]), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])'

export function Dialog({
  label,
  onClose,
  role = 'dialog',
  children,
  ...props
}: Omit<React.HTMLAttributes<HTMLDivElement>, 'role'> & {
  label: string
  /** Fehlt onClose, bewirkt Esc nichts (z. B. beim einmalig angezeigten Passwort). */
  onClose?: () => void
  role?: 'dialog' | 'alertdialog'
}) {
  const ref = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  useEffect(() => {
    close.current = onClose
  })

  useEffect(() => {
    const el = ref.current!
    const vorher = document.activeElement as HTMLElement | null
    stapel.push(el)
    el.focus()

    function onKey(e: KeyboardEvent) {
      if (stapel[stapel.length - 1] !== el) return
      if (e.key === 'Escape') {
        e.preventDefault()
        close.current?.()
        return
      }
      if (e.key !== 'Tab') return
      const ziele = [...el.querySelectorAll<HTMLElement>(FOKUSIERBAR)].filter((z) => z.offsetParent)
      if (!ziele.length) return e.preventDefault()
      const erstes = ziele[0]
      const letztes = ziele[ziele.length - 1]
      const aktiv = document.activeElement
      const draussen = !el.contains(aktiv) || aktiv === el
      if (e.shiftKey && (draussen || aktiv === erstes)) {
        e.preventDefault()
        letztes.focus()
      } else if (!e.shiftKey && (!el.contains(aktiv) || aktiv === letztes)) {
        e.preventDefault()
        erstes.focus()
      }
    }

    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('keydown', onKey)
      stapel.splice(stapel.indexOf(el), 1)
      vorher?.focus()
    }
  }, [])

  return (
    <div ref={ref} role={role} aria-modal="true" aria-label={label} tabIndex={-1} {...props}>
      {children}
    </div>
  )
}
