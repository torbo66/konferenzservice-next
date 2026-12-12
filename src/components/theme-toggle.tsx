'use client'

import { useSyncExternalStore } from 'react'

function subscribe(onChange: () => void) {
  const o = new MutationObserver(onChange)
  o.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  return () => o.disconnect()
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(
    subscribe,
    () => document.documentElement.classList.contains('dark'),
    () => true
  )

  function toggle() {
    const next = !dark
    document.documentElement.classList.toggle('dark', next)
    try {
      localStorage.setItem('ks_theme', next ? 'dark' : 'light')
    } catch {
      // localStorage nicht verfügbar (z.B. privater Modus) - Umschalten gilt dann nur für die Session
    }
  }

  return (
    <button
      onClick={toggle}
      className="text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-neutral-100 border border-neutral-300 dark:border-neutral-700 rounded w-11 h-11 md:w-7 md:h-7 flex items-center justify-center text-xs font-mono shrink-0"
      title="Hell/Dunkel umschalten"
      aria-label="Hell/Dunkel umschalten"
    >
      {dark ? '◑' : '◐'}
    </button>
  )
}
