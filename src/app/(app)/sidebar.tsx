'use client'

import Link from 'next/link'
import { useState } from 'react'
import { usePathname } from 'next/navigation'
import type { Role } from '@/lib/types'
import { LogoutButton } from './logout-button'
import { ThemeToggle } from '@/components/theme-toggle'
import { VersionButton } from '@/components/version-button'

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

// Symbole der unteren Leiste (Handy/Tablet).
const SYMBOLE: Record<string, React.ReactNode> = {
  '/uebersicht': (
    <>
      <rect x="3" y="3" width="8" height="8" rx="2" />
      <rect x="15" y="3" width="8" height="8" rx="2" />
      <rect x="3" y="15" width="8" height="8" rx="2" />
      <rect x="15" y="15" width="8" height="8" rx="2" />
    </>
  ),
  '/buchungen': (
    <>
      <rect x="5" y="3" width="16" height="20" rx="3" />
      <path d="M9 9h8M9 13h8M9 17h5" />
    </>
  ),
  '/abrechnung': (
    <>
      <path d="M5 3h16v20l-3-2-2.5 2-2.5-2-2.5 2L8 21l-3 2z" />
      <path d="M9 9h8M9 13h8" />
    </>
  ),
  '/stammdaten': (
    <>
      <ellipse cx="13" cy="6" rx="9" ry="3" />
      <path d="M4 6v14c0 1.7 4 3 9 3s9-1.3 9-3V6M4 13c0 1.7 4 3 9 3s9-1.3 9-3" />
    </>
  ),
  sonstiges: (
    <>
      <circle cx="5" cy="13" r="2" fill="currentColor" />
      <circle cx="13" cy="13" r="2" fill="currentColor" />
      <circle cx="21" cy="13" r="2" fill="currentColor" />
    </>
  ),
  '/kalender': (
    <>
      <rect x="3" y="5" width="20" height="18" rx="4" />
      <path d="M3 11h20M8 2v5M18 2v5" />
    </>
  ),
  '/service': <path d="M3 19a10 10 0 0 1 20 0zM2 23h22M13 9V6M11 6h4" />,
  '/einstellungen': (
    <>
      <path d="M3 8h20M3 18h20" />
      <circle cx="9" cy="8" r="3" fill="currentColor" />
      <circle cx="17" cy="18" r="3" fill="currentColor" />
    </>
  ),
}

function NavSymbol({ name, size = 26 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 26 26" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {SYMBOLE[name]}
    </svg>
  )
}

// Bis zu 5 Einträge stehen direkt in der unteren Leiste. Sind es mehr,
// bleiben 4 stehen und der Rest wandert unter "Sonstiges".
const MAX_UNTEN = 5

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
  const [sonstigesOffen, setSonstigesOffen] = useState(false)
  const aktiv = (href: string) => pathname === href || pathname.startsWith(href + '/')
  const gruppiert = items.length > MAX_UNTEN
  const untenItems = gruppiert ? items.slice(0, MAX_UNTEN - 1) : items
  const sonstigesItems = gruppiert ? items.slice(MAX_UNTEN - 1) : []
  const sonstigesAktiv = sonstigesItems.some((i) => i.href && aktiv(i.href))

  return (
    <>
    <aside className="hidden md:flex print:hidden w-56 shrink-0 border-r border-neutral-200 dark:border-neutral-800 flex flex-col bg-neutral-50 dark:bg-neutral-950">
      <div className="px-5 py-6">
        <h1 className="text-lg font-bold">
          Konferenz<span className="text-lime-700 dark:text-lime-400">Service</span>
        </h1>
        <VersionButton />
      </div>

      <nav className="flex-1 px-2 space-y-1">
        {items.map((item) =>
          item.href ? (
            <Link
              key={item.label}
              href={item.href}
              className={`block px-3 py-2 rounded text-sm ${
                aktiv(item.href)
                  ? 'bg-neutral-200 dark:bg-neutral-800 text-lime-700 dark:text-lime-400'
                  : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-900'
              }`}
            >
              {item.label}
            </Link>
          ) : (
            <div
              key={item.label}
              className="flex items-center justify-between px-3 py-2 rounded text-sm text-neutral-600 dark:text-neutral-400 cursor-not-allowed"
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

      <div className="px-5 py-4 border-t border-neutral-200 dark:border-neutral-800 text-xs text-neutral-600 dark:text-neutral-400 font-mono">
        {displayName} ({role}) · {locationLabel}
        <div className="mt-2 flex items-center gap-2">
          <LogoutButton />
          <ThemeToggle />
        </div>
      </div>
    </aside>

      {/* Handy/Tablet: obere Leiste und untere Navigation */}
      <header className="md:hidden print:hidden flex items-center justify-between gap-2 px-4 py-2 border-b border-neutral-200 dark:border-neutral-800">
        <div className="min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="text-base font-bold leading-tight">
              Konferenz<span className="text-lime-700 dark:text-lime-400">Service</span>
            </span>
            <VersionButton layout="inline" />
          </div>
          <div className="text-xs text-neutral-600 dark:text-neutral-400 truncate">
            {displayName} ({role}) · {locationLabel}
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle />
          <LogoutButton compact />
        </div>
      </header>

      {sonstigesOffen && (
        <button
          type="button"
          aria-label="Menü schließen"
          onClick={() => setSonstigesOffen(false)}
          className="md:hidden print:hidden fixed inset-0 z-30 bg-black/40 cursor-default"
        />
      )}

      <nav className="md:hidden print:hidden fixed bottom-0 inset-x-0 z-40 flex border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-950 pb-[env(safe-area-inset-bottom)]">
        {untenItems.map((item) =>
          item.href ? (
            <Link
              key={item.label}
              href={item.href}
              onClick={() => setSonstigesOffen(false)}
              aria-current={aktiv(item.href) ? 'page' : undefined}
              className={`flex-1 min-w-0 px-1 text-center text-[11px] flex flex-col items-center gap-0.5 pt-2 pb-2.5 ${
                aktiv(item.href)
                  ? 'text-lime-700 dark:text-lime-400 font-bold border-t-2 border-lime-600 -mt-px'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              <NavSymbol name={item.href} />
              <span className="truncate max-w-full">{item.label}</span>
            </Link>
          ) : null
        )}

        {gruppiert && (
          <div className="flex-1 min-w-0 relative flex">
            <button
              type="button"
              onClick={() => setSonstigesOffen((o) => !o)}
              aria-expanded={sonstigesOffen}
              aria-haspopup="true"
              className={`flex-1 min-w-0 px-1 text-center text-[11px] flex flex-col items-center gap-0.5 pt-2 pb-2.5 ${
                sonstigesAktiv || sonstigesOffen
                  ? 'text-lime-700 dark:text-lime-400 font-bold border-t-2 border-lime-600 -mt-px'
                  : 'text-neutral-600 dark:text-neutral-400'
              }`}
            >
              <NavSymbol name="sonstiges" />
              Sonstiges
            </button>

            {sonstigesOffen && (
              <div
                role="menu"
                className="absolute bottom-full right-2 mb-2 w-56 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-lg overflow-hidden"
              >
                {sonstigesItems.map((item) =>
                  item.href ? (
                    <Link
                      key={item.label}
                      href={item.href}
                      role="menuitem"
                      onClick={() => setSonstigesOffen(false)}
                      aria-current={aktiv(item.href) ? 'page' : undefined}
                      className={`flex items-center gap-3 px-4 py-3 text-sm border-b last:border-b-0 border-neutral-200 dark:border-neutral-800 ${
                        aktiv(item.href)
                          ? 'text-lime-700 dark:text-lime-400 font-bold'
                          : 'text-neutral-800 dark:text-neutral-200'
                      }`}
                    >
                      <NavSymbol name={item.href} size={22} />
                      {item.label}
                    </Link>
                  ) : null
                )}
              </div>
            )}
          </div>
        )}
      </nav>
    </>
  )
}
