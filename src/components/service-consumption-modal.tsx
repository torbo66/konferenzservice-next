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
    <Dialog label="Verbrauch erfassen" onClose={onClose} className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded w-full max-w-lg max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-neutral-200 dark:border-neutral-800">
          <h2 className="font-bold">Verbrauch erfassen</h2>
          <button onClick={onClose} className="w-11 h-11 md:w-7 md:h-7 shrink-0 text-neutral-500 dark:text-neutral-400" type="button" aria-label="Schließen">
            ✕
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          <div className="text-xs font-mono text-neutral-600 dark:text-neutral-400 mb-4">
            #{booking.id} · {booking.room} · {booking.date} {booking.time_from?.slice(0, 5)}–
            {booking.time_to?.slice(0, 5)} · {booking.participants ?? 1} Teilnehmer
          </div>

          {lines.length === 0 ? (
            <div className="text-sm text-neutral-600 dark:text-neutral-400">Keine Produkte in dieser Buchung.</div>
          ) : (
            <div className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-2 text-xs uppercase text-neutral-600 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800 pb-2 mb-2">
              <div>Produkt</div>
              <div>Bestellt</div>
              <div>Verbraucht</div>
              <div>Rücklauf</div>
            </div>
          )}
          {lines.map(({ ordered, product }) => {
            const c = Math.min(ordered.qty, Math.max(0, consumed[ordered.id] ?? 0))
            return (
              <div
                key={ordered.id}
                className="grid grid-cols-[2fr_1fr_1fr_1fr] gap-2 items-center py-2 border-b border-neutral-100 dark:border-neutral-900 text-sm"
              >
                <div>
                  <div>{product!.name}</div>
                  <div className="text-xs text-neutral-600 dark:text-neutral-400 font-mono">{product!.unit}</div>
                </div>
                <div className="font-mono text-xs">{ordered.qty}</div>
                <div>
                  <input
                    type="number"
                    min={0}
                    max={ordered.qty}
                    aria-label={`Verbraucht: ${product!.name}`} value={c}
                    onChange={(e) => setQty(ordered.id, ordered.qty, parseInt(e.target.value) || 0)}
                    className="input w-20"
                  />
                </div>
                <div className="font-mono text-xs text-lime-700 dark:text-lime-400">{ordered.qty - c}</div>
              </div>
            )
          })}
        </div>
        {fehler && (
          <div className="px-5 pb-2 text-xs text-red-600 dark:text-red-500">{fehler}</div>
        )}

        <div className="flex justify-end gap-2 px-5 py-4 border-t border-neutral-200 dark:border-neutral-800">
          <button className="btn-secondary" onClick={onClose}>
            Abbrechen
          </button>
          <button className="btn-primary" onClick={save} disabled={saving}>
            {saving ? 'Speichern...' : 'Speichern'}
          </button>
        </div>
      </div>
    </Dialog>
  )
}
