import { redirect } from 'next/navigation'
import { getCurrentProfile, getLocations, getSettings } from '@/lib/data'
import { Sidebar } from './sidebar'
import { IdleLogout } from '@/components/idle-logout'
import { OfflineBanner } from '@/components/offline-banner'

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const profile = await getCurrentProfile()
  if (!profile) redirect('/login')

  const [locations, settings] = await Promise.all([getLocations(), getSettings()])
  const locationLabel =
    profile.role === 'admin'
      ? 'Alle Standorte'
      : locations.find((l) => l.id === profile.location_id)?.name ?? 'Kein Standort'

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100">
      <Sidebar
        role={profile.role}
        displayName={profile.vorname ?? profile.username}
        locationLabel={locationLabel}
      />
      <main className="flex-1 min-w-0 px-4 py-4 pb-20 md:px-8 md:py-8 md:pb-8">{children}</main>
      <IdleLogout timeoutMinutes={settings.timeout} />
      <OfflineBanner />
    </div>
  )
}
