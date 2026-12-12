'use client'

import { Dialog } from './dialog'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Booking, Product } from '@/lib/types'
import { roomLocationName } from './booking-row'
import type { Location, Room } from '@/lib/types'

const STATUS_LABEL: Record<string, string> = { pending: 'Ausstehend', active: 'Aktiv' }
const DELIVERY_LABEL: Record<string, string> = {
  offen: 'Offen',
  vorbereitet: 'Vorbereitet',
  ausgeliefert: 'Ausgeliefert',
}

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

  return (
    <Dialog label={booking.room} onClose={onClose} className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4 print:static print:bg-white print:p-0">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded w-full max-w-lg max-h-[90vh] flex flex-col print:bg-white print:text-black print:border-0">
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200 dark:border-neutral-800 print:border-black">
          <h2 className="font-bold">{booking.room}</h2>
          <button onClick={onClose} className="w-11 h-11 md:w-7 md:h-7 shrink-0 text-neutral-500 dark:text-neutral-400 print:hidden" type="button" aria-label="Schließen">
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5 print-area">
          <div className="flex gap-2 mb-4">
            <span className="text-xs px-2 py-1 rounded bg-neutral-200 dark:bg-neutral-700">
              {STATUS_LABEL[booking.status] ?? booking.status}
            </span>
            <span className="text-xs px-2 py-1 rounded bg-lime-500/20 text-lime-800 dark:text-lime-400">
              {DELIVERY_LABEL[deliveryStatus]}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
            <Fact label="Standort" value={roomLocationName(rooms, locations, booking.room)} />
            <Fact label="Datum" value={booking.date} />
            <Fact label="Zeit" value={`${booking.time_from?.slice(0, 5)}–${booking.time_to?.slice(0, 5)}`} />
            <Fact label="Teilnehmer" value={String(booking.participants ?? 1)} />
            <Fact label="Kostenstelle" value={booking.costcenter} />
          </div>

          {booking.note && (
            <div className="mb-4">
              <div className="text-xs uppercase text-neutral-600 dark:text-neutral-400 mb-1">Bemerkung</div>
              <div className="text-sm">{booking.note}</div>
            </div>
          )}

          <div className="text-xs uppercase text-neutral-600 dark:text-neutral-400 mb-2">Produkte</div>
          {lines.length === 0 ? (
            <div className="text-sm text-neutral-600 dark:text-neutral-400">Keine Produkte in dieser Buchung.</div>
          ) : (
            lines.map(({ ordered, product }) => (
              <div
                key={ordered.id}
                className="flex justify-between py-2 border-b border-neutral-200 dark:border-neutral-800 text-sm print:border-neutral-300"
              >
                <span>{product!.name}</span>
                <span className="font-mono font-bold">
                  {ordered.qty} {product!.unit}
                </span>
              </div>
            ))
          )}
        </div>

        {fehler && (
          <div className="px-5 pb-2 text-xs text-red-600 dark:text-red-500 print:hidden">{fehler}</div>
        )}

        <div className="flex flex-wrap justify-end gap-2 px-5 py-4 border-t border-neutral-200 dark:border-neutral-800 print:hidden">
          <button className="btn-secondary" onClick={print}>
            Drucken
          </button>
          <button className="btn-secondary" onClick={onClose}>
            Schließen
          </button>
          {deliveryStatus === 'vorbereitet' && (
            <button className="btn-secondary" onClick={() => advance('offen')} disabled={saving}>
              ↩ Offen
            </button>
          )}
          {deliveryStatus === 'ausgeliefert' && (
            <button className="btn-secondary" onClick={() => advance('vorbereitet')} disabled={saving}>
              ↩ Nicht ausgeliefert
            </button>
          )}
          {deliveryStatus === 'offen' && (
            <button className="btn-primary" onClick={() => advance('vorbereitet')} disabled={saving}>
              Vorbereitet
            </button>
          )}
          {deliveryStatus === 'vorbereitet' && (
            <button className="btn-primary" onClick={() => advance('ausgeliefert')} disabled={saving}>
              Ausgeliefert (quittieren)
            </button>
          )}
        </div>
      </div>
    </Dialog>
  )
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="text-[11px] uppercase text-neutral-600 dark:text-neutral-400 mb-0.5">{label}</div>
      <div className="font-semibold">{value}</div>
    </div>
  )
}
