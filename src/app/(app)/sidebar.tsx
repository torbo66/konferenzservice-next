'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Role } from '@/lib/types'
import { LogoutButton } from './logout-button'
import { ThemeToggle } from '@/components/theme-toggle'
import { APP_BUILD_DATE, APP_COMMIT, APP_VERSION } from '@/lib/version'

interface NavItem {
  label: string
  href: string | null
  roles: Role[]
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Übersicht', href: '/uebersicht', roles: ['admin', 'user'] },
  { label: 'Buchungen', href: '/buchungen', roles: ['admin', 'user'] },
  { label: 'Kalender', href: '/kalender', roles: ['admin', 'user', 'service'] },
  { label: 'Abrechnung', href: '/abrechnung', roles: ['admin', 'user'] },
  { label: 'Stammdaten', href: '/stammdaten', roles: ['admin'] },
  { label: 'Service', href: '/service', roles: ['service'] },
  { label: 'Einstellungen', href: '/einstellungen', roles: ['admin', 'user', 'service'] },
]

export function Sidebar({
  role,
  displayName,
  locationLabel,
}: {
  role: Role
  displayName: string
  locationLabel: string
}) {
  const pathname = usePathname()
  const items = NAV_ITEMS.filter((i) => i.roles.includes(role))

  return (
    <>
    <aside className="hidden md:flex print:hidden w-56 shrink-0 border-r border-neutral-200 dark:border-neutral-800 flex flex-col bg-neutral-50 dark:bg-neutral-950">
      <div className="px-5 py-6">
        <h1 className="text-lg font-bold">
          Konferenz<span className="text-lime-700 dark:text-lime-400">Service</span>
        </h1>
        <div className="mt-1 text-[10px] font-mono text-neutral-500 dark:text-neutral-500">
          {APP_VERSION}
          <br />
          {APP_BUILD_DATE}
          {APP_COMMIT && ` · ${APP_COMMIT}`}
        </div>
      </div>

      <nav className="flex-1 px-2 space-y-1">
        {items.map((item) =>
          item.href ? (
            <Link
              key={item.label}
              href={item.href}
              className={`block px-3 py-2 rounded text-sm ${
                pathname === item.href
                  ? 'bg-neutral-200 dark:bg-neutral-800 text-lime-700 dark:text-lime-400'
                  : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900'
              }`}
            >
              {item.label}
            </Link>
          ) : (
            <div
              key={item.label}
              className="flex items-center justify-between px-3 py-2 rounded text-sm text-neutral-400 dark:text-neutral-600 cursor-not-allowed"
              title="Noch nicht verfügbar"
            >
              {item.label}
              <span className="text-[10px] border border-neutral-200 dark:border-neutral-800 rounded px-1.5 py-0.5">
                bald
              </span>
            </div>
          )
        )}
      </nav>

      <div className="px-5 py-4 border-t border-neutral-200 dark:border-neutral-800 text-xs text-neutral-600 dark:text-neutral-500 font-mono">
        {displayName} ({role}) · {locationLabel}
        <div className="mt-2 flex items-center gap-2">
          <LogoutButton />
          <ThemeToggle />
        </div>
      </div>
    </aside>

      {/* Handy/Tablet: obere Leiste und untere Navigation */}
      <header className="md:hidden print:hidden flex items-center justify-between gap-2 px-4 py-3 border-b border-neutral-200 dark:border-neutral-800">
        <div className="min-w-0">
          <div className="text-base font-bold leading-tight">
            Konferenz<span className="text-lime-700 dark:text-lime-400">Service</span>
          </div>
          <div className="text-[10px] font-mono text-neutral-500 truncate">
            {APP_VERSION} · {displayName} ({role}) · {locationLabel}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <LogoutButton />
          <ThemeToggle />
        </div>
      </header>

      <nav className="md:hidden print:hidden fixed bottom-0 inset-x-0 z-40 flex border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 overflow-x-auto">
        {items.map((item) =>
          item.href ? (
            <Link
              key={item.label}
              href={item.href}
              className={`flex-1 min-w-[72px] px-2 py-3 text-center text-[11px] ${
                pathname === item.href
                  ? 'text-lime-700 dark:text-lime-400 font-bold border-t-2 border-lime-600 -mt-px'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              {item.label}
            </Link>
          ) : null
        )}
      </nav>
    </>
  )
}
