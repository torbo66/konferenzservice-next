'use client'

import { Dialog } from './dialog'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Booking, Product } from '@/lib/types'
import { roomLocationName } from './booking-row'
import { LIEFERSTATUS } from './service-status'
import type { Location, Room } from '@/lib/types'

const STATUS_LABEL: Record<string, string> = { pending: 'Ausstehend', active: 'Aktiv' }

export function ServiceDetailModal({
  booking,
  products,
  rooms,
  locations,
  onClose,
  onUpdated,
}: {
  booking: Booking
  products: Product[]
  rooms: Room[]
  locations: Location[]
  onClose: () => void
  onUpdated: (b: Booking) => void
}) {
  const supabase = createClient()
  const [saving, setSaving] = useState(false)
  const [fehler, setFehler] = useState('')
  const deliveryStatus = booking.delivery_status || 'offen'

  async function advance(next: string) {
    setSaving(true)
    setFehler('')
    const { data, error } = await supabase
      .from('bookings')
      .update({ delivery_status: next })
      .eq('id', booking.id)
      .select()
      .single()
    setSaving(false)
    if (error) {
      setFehler(
        typeof navigator !== 'undefined' && !navigator.onLine
          ? 'Keine Verbindung. Der Status wurde nicht gespeichert. Sobald wieder Netz da ist, erneut tippen.'
          : 'Nicht gespeichert: ' + error.message
      )
      return
    }
    onUpdated(data as Booking)
    onClose()
  }

  function print() {
    window.print()
  }

  const lines = (booking.products ?? [])
    .map((p) => ({ ordered: p, product: products.find((x) => x.id === p.id) }))
    .filter((l) => l.product)

  const st = LIEFERSTATUS[deliveryStatus]
  const weiter = { offen: 'vorbereitet', vorbereitet: 'ausgeliefert' }[deliveryStatus]
  const zurueck = { vorbereitet: 'offen', ausgeliefert: 'vorbereitet' }[deliveryStatus]

  return (
    <Dialog label={booking.room} onClose={onClose} className="ios-hintergrund print:static print:bg-white print:p-0">
      <div className="ios-blatt print:max-h-none print:bg-white print:text-black">
        <div className="flex items-center gap-2 px-4 pt-3 print:hidden">
          <div className="min-w-0 flex-1">
            <h2 className="text-[22px] font-bold leading-tight">{booking.room}</h2>
            <div className="text-[13px] text-(--ios-text2)">
              {booking.time_from?.slice(0, 5)}–{booking.time_to?.slice(0, 5)} · {STATUS_LABEL[booking.status] ?? booking.status}
            </div>
          </div>
          <button type="button" onClick={onClose} className="min-h-11 min-w-11 font-semibold text-(--ios-tint)">
            Schließen
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-2 print-area">
          <h2 className="hidden text-xl font-bold print:block">{booking.room}</h2>
          <div className="px-4 pb-3 text-[13px] font-semibold" style={{ color: st.farbe }}>
            <span aria-hidden="true">{st.zeichen} </span>
            {st.text}
          </div>

          {booking.note && (
            <div className="ios-karte mb-4 px-4 py-3 text-[15px]">
              <div className="text-[13px] text-(--ios-text2)">Bemerkung</div>
              {booking.note}
            </div>
          )}

          <ul className="ios-karte mb-4 divide-y divide-(--ios-linie)">
            {lines.length === 0 ? (
              <li className="px-4 py-3 text-(--ios-text2)">Keine Produkte in dieser Buchung.</li>
            ) : (
              lines.map(({ ordered, product }) => (
                <li key={ordered.id} className="flex min-h-13 items-center justify-between gap-3 px-4 py-2">
                  <span>{product!.name}</span>
                  <span className="font-semibold tabular-nums">
                    {ordered.qty} {product!.unit}
                  </span>
                </li>
              ))
            )}
          </ul>

          <dl className="ios-karte divide-y divide-(--ios-linie) text-[15px]">
            <Fact label="Datum" value={booking.date.split('-').reverse().join('.')} />
            <Fact label="Zeit" value={`${booking.time_from?.slice(0, 5)}–${booking.time_to?.slice(0, 5)}`} />
            <Fact label="Standort" value={roomLocationName(rooms, locations, booking.room)} />
            <Fact label="Teilnehmer" value={String(booking.participants ?? 1)} />
            <Fact label="Kostenstelle" value={booking.costcenter} />
          </dl>
        </div>

        {fehler && (
          <div role="alert" className="px-4 pt-2 text-[13px] text-(--ios-fehler) print:hidden">{fehler}</div>
        )}

        <div className="flex flex-col gap-1 px-4 pt-3 pb-4 print:hidden">
          {weiter && (
            <button type="button" className="ios-haupt" onClick={() => advance(weiter)} disabled={saving}>
              {deliveryStatus === 'offen' ? 'Als vorbereitet markieren' : 'Lieferung quittieren'}
            </button>
          )}
          <div className="flex justify-center gap-6">
            {zurueck && (
              <button type="button" className="min-h-11 text-(--ios-tint)" onClick={() => advance(zurueck)} disabled={saving}>
                {deliveryStatus === 'vorbereitet' ? 'Zurück auf Offen' : 'Nicht ausgeliefert'}
              </button>
            )}
            <button type="button" className="min-h-11 text-(--ios-tint)" onClick={print}>
              Drucken
            </button>
          </div>
        </div>
      </div>
    </Dialog>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-3 px-4 py-2">
      <dt className="text-(--ios-text2)">{label}</dt>
      <dd className="text-right">{value}</dd>
    </div>
  )
}
