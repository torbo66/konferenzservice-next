import { redirect } from 'next/navigation'
import { getBookings, getCurrentProfile, getProducts, getSettings } from '@/lib/data'
import { SessionSetting } from '@/components/session-setting'
import { PasswordChangeSetting } from '@/components/password-change-setting'
import { QuickSelectManager } from '@/components/quick-select-manager'
import { CsvExportButton } from '@/components/csv-export-button'

export default async function EinstellungenPage() {
  const profile = await getCurrentProfile()
  if (!profile) redirect('/login')

  const isAdmin = profile.role === 'admin'
  // Abmelde-Zeit, Schnellauswahl und Datenexport sehen nur Administratoren.
  // Die Daten werden für alle anderen gar nicht erst geladen.
  const [settings, products, bookings] = isAdmin
    ? await Promise.all([getSettings(), getProducts(), getBookings()])
    : [null, null, null]

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-bold mb-2">
        Ein<span className="text-lime-700 dark:text-lime-400">stellungen</span>
      </h1>

      <PasswordChangeSetting email={profile.email ?? ''} />
      {isAdmin && settings && products && bookings && (
        <>
          <SessionSetting initialTimeout={settings.timeout} editable />
          <QuickSelectManager
            products={products}
            initialQuickSelect={settings.quick_select}
            editable
          />

          <div className="border border-neutral-200 dark:border-neutral-800 rounded">
            <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 text-xs font-mono uppercase text-lime-700 dark:text-lime-400">
              Daten
            </div>
            <div className="p-4">
              <CsvExportButton bookings={bookings} />
              <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-3">
                Daten werden in Supabase gespeichert und sind für alle Nutzer verfügbar.
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
