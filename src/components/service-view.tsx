'use client'

import { useMemo, useState, useSyncExternalStore } from 'react'
import { heuteIso } from '@/lib/datum'
import { LIEFERSTATUS } from './service-status'
import type { Booking, Location, Product, Room } from '@/lib/types'
import { ServiceDetailModal } from './service-detail-modal'
import { ServiceConsumptionModal } from './service-consumption-modal'

// "2026-12-12" wird zu "Sa., 12. Dez.", unabhängig von der Zeitzone des Rechners.
function datumText(iso: string, stil: 'short' | 'long' = 'short') {
  return new Intl.DateTimeFormat('de-DE', { weekday: stil, day: 'numeric', month: stil, timeZone: 'UTC' })
    .format(new Date(`${iso}T00:00:00Z`))
}

const nachZeit = (a: Booking, b: Booking) =>
  `${a.date} ${a.time_from}`.localeCompare(`${b.date} ${b.time_from}`)

const nieAendern = () => () => {}

export function ServiceView({
  initialBookings,
  products,
  rooms,
  locations,
  standort,
}: {
  initialBookings: Booking[]
  products: Product[]
  rooms: Room[]
  locations: Location[]
  standort: string
}) {
  const [bookings, setBookings] = useState(initialBookings)
  const [detailBooking, setDetailBooking] = useState<Booking | null>(null)
  const [consumptionBooking, setConsumptionBooking] = useState<Booking | null>(null)

  const [ansicht, setAnsicht] = useState<'liefern' | 'verbrauch'>('liefern')
  // Erst im Browser bekannt: Der Server rechnet in einer anderen Zeitzone.
  const heute = useSyncExternalStore(nieAendern, () => heuteIso(), () => '')

  const gruppen = useMemo(() => {
    if (ansicht === 'verbrauch') {
      const fertig = bookings.filter((b) => b.status === 'done').sort(nachZeit).reverse()
      return fertig.length ? [{ titel: 'Beendete Veranstaltungen', zeilen: fertig, mitDatum: true }] : []
    }
    const liefern = bookings.filter((b) => b.status === 'pending' || b.status === 'active').sort(nachZeit)
    const offen = liefern.filter((b) => b.delivery_status !== 'ausgeliefert')
    const geliefert = liefern.filter((b) => b.delivery_status === 'ausgeliefert')
    const tage = [...new Set(offen.map((b) => b.date))].map((tag) => ({
      titel: tag === heute ? `Heute, ${datumText(tag)}` : datumText(tag),
      zeilen: offen.filter((b) => b.date === tag),
      mitDatum: false,
    }))
    if (geliefert.length) tage.push({ titel: 'Ausgeliefert', zeilen: geliefert, mitDatum: true })
    return tage
  }, [bookings, ansicht, heute])

  function handleUpdated(b: Booking) {
    setBookings((prev) => prev.map((x) => (x.id === b.id ? b : x)))
  }

  return (
    <div className="ios mx-auto max-w-2xl">
      <div className="px-1 text-[13px] text-(--ios-text2) min-h-[17px]">
        {heute && `${datumText(heute, 'long')} · ${standort}`}
      </div>
      <h1 className="mx-1 mb-3 text-[34px] font-bold leading-tight tracking-tight">Service</h1>

      <div className="mb-6 flex rounded-[10px] bg-(--ios-fuell) p-0.5">
        {(['liefern', 'verbrauch'] as const).map((a) => (
          <button
            key={a}
            type="button"
            aria-pressed={ansicht === a}
            onClick={() => setAnsicht(a)}
            className={`flex-1 min-h-11 rounded-lg text-[15px] font-semibold ${ansicht === a ? 'bg-(--ios-wahl) shadow-sm' : ''}`}
          >
            {a === 'liefern' ? 'Liefern' : 'Verbrauch'}
          </button>
        ))}
      </div>

      {gruppen.length === 0 && (
        <p className="px-4 py-8 text-center text-[15px] text-(--ios-text2)">
          {ansicht === 'liefern'
            ? 'Keine anstehenden Buchungen.'
            : 'Noch nichts zu erfassen. Eine Buchung erscheint hier, sobald sie unter "Buchungen" als beendet markiert ist.'}
        </p>
      )}

      {gruppen.map((g) => (
        <section key={g.titel} className="mb-6">
          <h2 className="mx-4 mb-2 text-[13px] font-semibold text-(--ios-text2)">{g.titel}</h2>
          <ul className="overflow-hidden rounded-xl bg-(--ios-zelle)">
            {g.zeilen.map((b) => {
              const erfasst = !!b.billing_data && Object.keys(b.billing_data).length > 0
              const st =
                ansicht === 'liefern'
                  ? LIEFERSTATUS[b.delivery_status || 'offen']
                  : erfasst
                    ? { text: 'Erfasst', zeichen: '●', farbe: 'var(--ios-fertig)' }
                    : { text: 'Verbrauch offen', zeichen: '○', farbe: 'var(--ios-offen)' }
              return (
                <li key={b.id} className="group">
                  <button
                    type="button"
                    onClick={() => (ansicht === 'liefern' ? setDetailBooking(b) : setConsumptionBooking(b))}
                    className="flex w-full cursor-pointer items-center gap-3 pl-4 text-left"
                  >
                    <span className="block w-12 shrink-0 tabular-nums">
                      <span className="block font-semibold">{b.time_from?.slice(0, 5)}</span>
                      <span className="block text-[13px] text-(--ios-text2)">{b.time_to?.slice(0, 5)}</span>
                    </span>
                    <span className="flex min-w-0 flex-1 items-center gap-2 border-b border-(--ios-linie) py-3 pr-4 group-last:border-b-0">
                      <span className="block min-w-0 flex-1">
                        <span className="block">{b.room}</span>
                        <span className="block text-[13px] text-(--ios-text2)">
                          {g.mitDatum && `${datumText(b.date)} · `}
                          {b.participants ?? 1} {(b.participants ?? 1) === 1 ? 'Person' : 'Personen'}
                        </span>
                        <span className="mt-0.5 block text-[13px] font-semibold" style={{ color: st.farbe }}>
                          <span aria-hidden="true">{st.zeichen} </span>
                          {st.text}
                        </span>
                      </span>
                      <span aria-hidden="true" className="text-xl text-neutral-400">›</span>
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}

      {detailBooking && (
        <ServiceDetailModal
          booking={detailBooking}
          products={products}
          rooms={rooms}
          locations={locations}
          onClose={() => setDetailBooking(null)}
          onUpdated={handleUpdated}
        />
      )}
      {consumptionBooking && (
        <ServiceConsumptionModal
          booking={consumptionBooking}
          products={products}
          onClose={() => setConsumptionBooking(null)}
          onSaved={handleUpdated}
        />
      )}
    </div>
  )
}
