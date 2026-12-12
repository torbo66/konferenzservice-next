'use client'

import { useEffect, useState } from 'react'
import { RELEASE_NOTES } from '@/lib/release-notes'
import { APP_BUILD_DATE, APP_COMMIT, APP_VERSION } from '@/lib/version'

/**
 * Zeigt die Version an. Ein Klick öffnet die Release Notes.
 * layout="block": untereinander (Seitenleiste), layout="inline": eine Zeile (Handy).
 */
export function VersionButton({ layout = 'block' }: { layout?: 'block' | 'inline' }) {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        title="Release Notes anzeigen"
        className={
          layout === 'inline'
            ? 'text-[10px] font-mono text-neutral-500 underline decoration-dotted hover:text-lime-700 dark:hover:text-lime-400'
            : 'mt-1 block text-left text-[10px] font-mono text-neutral-500 dark:text-neutral-400 underline decoration-dotted hover:text-lime-700 dark:hover:text-lime-400'
        }
      >
        {layout === 'inline' ? (
          APP_VERSION
        ) : (
          <>
            {APP_VERSION}
            <br />
            {APP_BUILD_DATE}
            {APP_COMMIT && ` · ${APP_COMMIT}`}
          </>
        )}
      </button>

      {open && (
        <div
          className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 print:hidden"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label="Release Notes"
        >
          <div
            className="bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded w-full max-w-lg max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
              <div>
                <div className="text-sm font-bold">Release Notes</div>
                <div className="text-[10px] font-mono text-neutral-500">
                  aktuell {APP_VERSION}
                  {APP_BUILD_DATE && ` · ${APP_BUILD_DATE}`}
                  {APP_COMMIT && ` · ${APP_COMMIT}`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Schließen"
                className="text-neutral-500 hover:text-neutral-900 dark:hover:text-neutral-100 text-lg leading-none w-11 h-11 md:w-7 md:h-7"
              >
                ×
              </button>
            </div>

            <div className="overflow-y-auto px-5 py-4 space-y-5">
              {RELEASE_NOTES.map((note) => (
                <div key={note.version}>
                  <div className="flex items-baseline gap-2 mb-1">
                    <span className="text-sm font-bold font-mono text-lime-700 dark:text-lime-400">
                      V{note.version}
                    </span>
                    <span className="text-xs text-neutral-500">{note.date}</span>
                  </div>
                  <ul className="list-disc pl-5 space-y-1 text-sm text-neutral-700 dark:text-neutral-300">
                    {note.changes.map((c, i) => (
                      <li key={i}>{c}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="flex justify-end px-5 py-4 border-t border-neutral-200 dark:border-neutral-800">
              <button type="button" onClick={() => setOpen(false)} className="btn-secondary">
                Schließen
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
