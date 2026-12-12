'use client'

import { Dialog } from './dialog'
import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Booking, Product } from '@/lib/types'

export function ServiceConsumptionModal({
  booking,
  products,
  onClose,
  onSaved,
}: {
  booking: Booking
  products: Product[]
  onClose: () => void
  onSaved: (b: Booking) => void
}) {
  const supabase = createClient()
  const [consumed, setConsumed] = useState<Record<number, number>>(() => {
    const map: Record<number, number> = {}
    booking.products?.forEach((p) => {
      map[p.id] = booking.billing_data?.[p.id] ?? p.qty
    })
    return map
  })
  const [saving, setSaving] = useState(false)
  const [fehler, setFehler] = useState('')

  const lines = (booking.products ?? [])
    .map((p) => ({ ordered: p, product: products.find((x) => x.id === p.id) }))
    .filter((l) => l.product)

  function setQty(id: number, max: number, value: number) {
    setConsumed((prev) => ({ ...prev, [id]: Math.min(max, Math.max(0, value)) }))
  }

  async function save() {
    setSaving(true)
    setFehler('')
    const { data, error } = await supabase
      .from('bookings')
      .update({ billing_data: consumed })
      .eq('id', booking.id)
      .select()
      .single()
    setSaving(false)
    if (error) {
      setFehler(
        typeof navigator !== 'undefined' && !navigator.onLine
          ? 'Keine Verbindung. Der Verbrauch wurde nicht gespeichert. Das Fenster bleibt offen, die Eingaben bleiben erhalten.'
          : 'Nicht gespeichert: ' + error.message
      )
      return
    }
    onSaved(data as Booking)
    onClose()
  }

  return (
    <Dialog label="Verbrauch erfassen" onClose={onClose} className="ios-hintergrund">
      <div className="ios-blatt">
        <div className="flex items-center gap-2 px-4 pt-3">
          <div className="min-w-0 flex-1">
            <h2 className="text-[22px] font-bold leading-tight">{booking.room}</h2>
            <div className="text-[13px] text-(--ios-text2)">
              {booking.date.split('-').reverse().join('.')} · {booking.time_from?.slice(0, 5)}–
              {booking.time_to?.slice(0, 5)} · {booking.participants ?? 1} Teilnehmer
            </div>
          </div>
          <button type="button" onClick={onClose} className="min-h-11 font-semibold text-(--ios-tint)">
            Abbrechen
          </button>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 pt-4">
          <h3 className="mx-4 mb-2 text-[13px] font-semibold text-(--ios-text2)">Verbraucht</h3>
          <ul className="ios-karte divide-y divide-(--ios-linie)">
            {lines.length === 0 && (
              <li className="px-4 py-3 text-(--ios-text2)">Keine Produkte in dieser Buchung.</li>
            )}
            {lines.map(({ ordered, product }) => {
              const c = Math.min(ordered.qty, Math.max(0, consumed[ordered.id] ?? 0))
              return (
                <li key={ordered.id} className="flex min-h-13 items-center gap-3 py-2 pr-2 pl-4">
                  <span className="min-w-0 flex-1">
                    <span className="block">{product!.name}</span>
                    <span className="block text-[13px] text-(--ios-text2)">
                      {product!.unit}, bestellt {ordered.qty} · Rücklauf {ordered.qty - c}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center rounded-[10px] bg-(--ios-fuell)">
                    <button
                      type="button"
                      aria-label={`${product!.name}: weniger`}
                      onClick={() => setQty(ordered.id, ordered.qty, c - 1)}
                      className="h-11 w-11 text-[22px]"
                    >
                      −
                    </button>
                    <input
                      type="text"
                      inputMode="numeric"
                      aria-label={`Verbraucht: ${product!.name}`}
                      value={c}
                      onFocus={(e) => e.target.select()}
                      onChange={(e) =>
                        setQty(ordered.id, ordered.qty, parseInt(e.target.value.replace(/\D/g, '')) || 0)
                      }
                      className="h-11 w-10 bg-transparent text-center font-semibold tabular-nums"
                    />
                    <button
                      type="button"
                      aria-label={`${product!.name}: mehr`}
                      onClick={() => setQty(ordered.id, ordered.qty, c + 1)}
                      className="h-11 w-11 text-[22px]"
                    >
                      +
                    </button>
                  </span>
                </li>
              )
            })}
          </ul>
        </div>

        {fehler && (
          <div role="alert" className="px-4 pt-2 text-[13px] text-(--ios-fehler)">{fehler}</div>
        )}

        <div className="flex flex-col px-4 pt-3 pb-4">
          <button type="button" className="ios-haupt" onClick={save} disabled={saving}>
            {saving ? 'Speichern...' : 'Verbrauch speichern'}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
