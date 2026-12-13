'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Location, Room } from '@/lib/types'

export function RoomsManager({
  initialRooms,
  locations,
}: {
  initialRooms: Room[]
  locations: Location[]
}) {
  const supabase = createClient()
  const [rooms, setRooms] = useState(initialRooms)
  const [name, setName] = useState('')
  const [locationId, setLocationId] = useState<string>('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editValue, setEditValue] = useState('')
  const [renaming, setRenaming] = useState(false)

  async function addRoom() {
    const trimmed = name.trim()
    if (!trimmed) return
    const { data, error } = await supabase
      .from('rooms')
      .insert({ name: trimmed, location_id: locationId ? Number(locationId) : null })
      .select()
      .single()
    if (error) {
      alert('Fehler beim Anlegen — Name evtl. bereits vergeben.')
      return
    }
    setRooms((prev) => [...prev, data as Room])
    setName('')
    setLocationId('')
  }

  async function updateRoomLocation(room: Room, value: string) {
    const location_id = value ? Number(value) : null
    const { error } = await supabase.from('rooms').update({ location_id }).eq('id', room.id)
    if (!error) {
      setRooms((prev) => prev.map((r) => (r.id === room.id ? { ...r, location_id } : r)))
    }
  }

  async function removeRoom(room: Room) {
    const { count } = await supabase
      .from('bookings')
      .select('id', { count: 'exact', head: true })
      .eq('room', room.name)
    if (count && count > 0) {
      alert(`Raum wird noch von ${count} Buchung(en) verwendet und kann nicht gelöscht werden.`)
      return
    }
    if (!confirm(`Raum "${room.name}" löschen?`)) return
    const { error } = await supabase.from('rooms').delete().eq('id', room.id)
    if (error) {
      alert('Löschen fehlgeschlagen — wird evtl. noch von Buchungen referenziert.')
      return
    }
    setRooms((prev) => prev.filter((r) => r.id !== room.id))
  }

  function startEdit(room: Room) {
    setEditingId(room.id)
    setEditValue(room.name)
  }

  function cancelEdit() {
    setEditingId(null)
    setEditValue('')
  }

  async function confirmRename(room: Room) {
    const trimmed = editValue.trim()
    if (!trimmed) return
    if (trimmed === room.name) {
      cancelEdit()
      return
    }
    if (rooms.some((r) => r.id !== room.id && r.name.toLowerCase() === trimmed.toLowerCase())) {
      alert('Raumname existiert bereits.')
      return
    }
    setRenaming(true)
    try {
      const { error } = await supabase.from('rooms').update({ name: trimmed }).eq('id', room.id)
      if (error) throw error
      // Kaskade: bookings.room (Text) ueber room_id (FK) mitziehen
      const { error: cascadeError } = await supabase
        .from('bookings')
        .update({ room: trimmed })
        .eq('room_id', room.id)
      if (cascadeError) throw cascadeError

      setRooms((prev) => prev.map((r) => (r.id === room.id ? { ...r, name: trimmed } : r)))
      cancelEdit()
    } catch (e) {
      alert('Umbenennen fehlgeschlagen — Name evtl. bereits vergeben.')
      console.error(e)
    } finally {
      setRenaming(false)
    }
  }

  return (
    <div className="border border-neutral-200 dark:border-neutral-800 rounded">
      <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 text-xs font-mono uppercase text-lime-700 dark:text-lime-400">
        Konferenzräume
      </div>
      <div className="p-4">
        <div className="flex gap-2 mb-4 flex-wrap">
          <input
            type="text"
            aria-label="Raumname" value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Raumname"
            className="input flex-1 min-w-[160px]"
          />
          <select
            aria-label="Standort" value={locationId}
            onChange={(e) => setLocationId(e.target.value)}
            className="input w-auto max-w-[220px]"
          >
            <option value="">— Standort —</option>
            {locations.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
          <button className="btn-primary" onClick={addRoom} aria-label="Raum hinzufügen">
            +
          </button>
        </div>

        {/* Handy: Karten statt Tabelle */}
        <div className="lg:hidden space-y-2">
          {rooms.length === 0 ? (
            <div className="py-6 text-center text-neutral-600 dark:text-neutral-400">
              Noch keine Räume angelegt.
            </div>
          ) : (
            rooms.map((r) => (
              <div key={r.id} className="border border-neutral-200 dark:border-neutral-800 rounded p-3">
                {editingId === r.id ? (
                  <input
                    autoFocus
                    aria-label="Neuer Raumname"
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') confirmRename(r)
                      if (e.key === 'Escape') cancelEdit()
                    }}
                    disabled={renaming}
                    className="input w-full font-bold"
                  />
                ) : (
                  <div className="font-bold">{r.name}</div>
                )}

                <label className="block text-xs uppercase tracking-wide text-neutral-500 dark:text-neutral-400 mt-3 mb-1">
                  Standort
                </label>
                <select
                  aria-label={`Standort von ${r.name}`}
                  value={r.location_id ?? ''}
                  onChange={(e) => updateRoomLocation(r, e.target.value)}
                  className="input w-full"
                >
                  <option value="">— keiner —</option>
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>

                <div className="mt-3 flex gap-2">
                  {editingId === r.id ? (
                    <>
                      <button className="btn-primary flex-1" onClick={() => confirmRename(r)} disabled={renaming}>
                        Speichern
                      </button>
                      <button className="btn-secondary flex-1" onClick={cancelEdit} disabled={renaming}>
                        Abbrechen
                      </button>
                    </>
                  ) : (
                    <>
                      <button className="btn-secondary flex-1" onClick={() => startEdit(r)}>
                        Umbenennen
                      </button>
                      <button className="btn-danger" onClick={() => removeRoom(r)}>
                        Löschen
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <div className="hidden lg:block overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="text-left text-xs uppercase text-neutral-600 dark:text-neutral-400 border-b border-neutral-200 dark:border-neutral-800">
              <th className="py-2 font-medium">Raum</th>
              <th className="py-2 font-medium">Standort</th>
              <th className="py-2 font-medium">Aktionen</th>
            </tr>
          </thead>
          <tbody>
            {rooms.map((r) => (
              <tr key={r.id} className="border-b border-neutral-100 dark:border-neutral-900">
                <td className="py-2">
                  {editingId === r.id ? (
                    <input
                      autoFocus
                      aria-label="Neuer Raumname" value={editValue}
                      onChange={(e) => setEditValue(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') confirmRename(r)
                        if (e.key === 'Escape') cancelEdit()
                      }}
                      disabled={renaming}
                      className="input w-auto min-w-[140px]"
                    />
                  ) : (
                    r.name
                  )}
                </td>
                <td className="py-2">
                  <select
                    aria-label={`Standort von ${r.name}`} value={r.location_id ?? ''}
                    onChange={(e) => updateRoomLocation(r, e.target.value)}
                    className="input w-auto min-w-[150px]"
                  >
                    <option value="">— keiner —</option>
                    {locations.map((l) => (
                      <option key={l.id} value={l.id}>
                        {l.name}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="py-2 flex gap-1.5">
                  {editingId === r.id ? (
                    <>
                      <button className="btn-secondary" onClick={() => confirmRename(r)} disabled={renaming} aria-label="Speichern">
                        ✓
                      </button>
                      <button className="btn-secondary" onClick={cancelEdit} disabled={renaming} aria-label="Abbrechen">
                        ✕
                      </button>
                    </>
                  ) : (
                    <>
                      <button className="btn-secondary" onClick={() => startEdit(r)} aria-label={`${r.name} umbenennen`}>
                        ✎
                      </button>
                      <button className="btn-danger" onClick={() => removeRoom(r)} aria-label={`${r.name} löschen`}>
                        ✕
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
            {rooms.length === 0 && (
              <tr>
                <td colSpan={3} className="py-6 text-center text-neutral-600 dark:text-neutral-400">
                  Noch keine Räume angelegt.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        </div>
      </div>
    </div>
  )
}
