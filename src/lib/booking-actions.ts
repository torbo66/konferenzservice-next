import { createClient } from '@/lib/supabase/client'
import type { Booking } from '@/lib/types'

// Beide Funktionen liefern null bei Erfolg, sonst eine Meldung für die Oberfläche.
// .select() ist nötig: Blockt Row Level Security, meldet Supabase keinen Fehler,
// sondern ändert einfach null Zeilen.

function meldung(was: string, grund?: string) {
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    return `Keine Verbindung. ${was} Sobald wieder Netz da ist, erneut versuchen.`
  }
  return `${was} ${grund ?? 'Keine Berechtigung oder die Buchung existiert nicht mehr.'}`
}

export async function setBookingStatus(id: Booking['id'], status: Booking['status']) {
  const { data, error } = await createClient().from('bookings').update({ status }).eq('id', id).select('id')
  return error || !data?.length ? meldung('Der Status wurde nicht geändert.', error?.message) : null
}

export async function deleteBooking(id: Booking['id']) {
  const { data, error } = await createClient().from('bookings').delete().eq('id', id).select('id')
  return error || !data?.length ? meldung('Die Buchung wurde nicht gelöscht.', error?.message) : null
}
