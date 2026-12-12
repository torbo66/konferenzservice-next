'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'

interface Item {
  id: number
  name: string
}

export function ChipList({
  table,
  title,
  placeholder,
  initialItems,
}: {
  table: 'locations' | 'costcenters' | 'categories'
  title: string
  placeholder: string
  initialItems: Item[]
}) {
  const supabase = createClient()
  const [items, setItems] = useState(initialItems)
  const [value, setValue] = useState('')
  const [busy, setBusy] = useState(false)
  const [search, setSearch] = useState('')
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editValue, setEditValue] = useState('')
  const [renaming, setRenaming] = useState(false)

  function norm(s: string): string {
    return s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
  }

  const filteredItems = search.trim()
    ? items.filter((i) => norm(i.name).includes(norm(search)))
    : items

  async function add() {
    const name = value.trim()
    if (!name) return
    if (items.some((i) => i.name.toLowerCase() === name.toLowerCase())) {
      alert(title + ' existiert bereits.')
      return
    }
    setBusy(true)
    const { data, error } = await supabase.from(table).insert({ name }).select().single()
    setBusy(false)
    if (error) {
      alert('Fehler beim Anlegen.')
      return
    }
    setItems((prev) => [...prev, data as Item])
    setValue('')
  }

  async function checkUsage(item: Item): Promise<string | null> {
    if (table === 'categories') {
      const { count } = await supabase
        .from('products')
        .select('id', { count: 'exact', head: true })
        .eq('category', item.name)
      if (count && count > 0) {
        return `Kategorie wird noch von ${count} Produkt(en) verwendet und kann nicht gelöscht werden.`
      }
    } else if (table === 'costcenters') {
      const { count } = await supabase
        .from('bookings')
        .select('id', { count: 'exact', head: true })
        .eq('costcenter', item.name)
      if (count && count > 0) {
        return `Kostenstelle wird noch von ${count} Buchung(en) verwendet und kann nicht gelöscht werden.`
      }
    } else if (table === 'locations') {
      const { count: roomCount } = await supabase
        .from('rooms')
        .select('id', { count: 'exact', head: true })
        .eq('location_id', item.id)
      if (roomCount && roomCount > 0) {
        return `Standort wird noch von ${roomCount} Raum/Räumen verwendet und kann nicht gelöscht werden.`
      }
      const { count: userCount } = await supabase
        .from('profiles')
        .select('id', { count: 'exact', head: true })
        .eq('location_id', item.id)
      if (userCount && userCount > 0) {
        return `Standort wird noch von ${userCount} Benutzer(n) verwendet und kann nicht gelöscht werden.`
      }
    }
    return null
  }

  async function remove(item: Item) {
    const blocked = await checkUsage(item)
    if (blocked) {
      alert(blocked)
      return
    }
    if (!confirm(`"${item.name}" löschen?`)) return
    const { error } = await supabase.from(table).delete().eq('id', item.id)
    if (error) {
      alert(
        'Löschen fehlgeschlagen — wird evtl. noch von Räumen/Buchungen/Produkten referenziert.'
      )
      return
    }
    setItems((prev) => prev.filter((i) => i.id !== item.id))
  }

  function startEdit(item: Item) {
    setEditingId(item.id)
    setEditValue(item.name)
  }

  function cancelEdit() {
    setEditingId(null)
    setEditValue('')
  }

  async function confirmRename(item: Item) {
    const name = editValue.trim()
    if (!name) return
    if (name === item.name) {
      cancelEdit()
      return
    }
    if (items.some((i) => i.id !== item.id && i.name.toLowerCase() === name.toLowerCase())) {
      alert(title + ' existiert bereits.')
      return
    }
    setRenaming(true)
    try {
      const { error } = await supabase.from(table).update({ name }).eq('id', item.id)
      if (error) throw error

      // Kaskade: verknuepfte Text-Spalten (category/costcenter) ueber die FK-Spalte
      // (category_id/costcenter_id) mitziehen, damit keine Karteileichen entstehen.
      if (table === 'categories') {
        const { error: cascadeError } = await supabase
          .from('products')
          .update({ category: name })
          .eq('category_id', item.id)
        if (cascadeError) throw cascadeError
      } else if (table === 'costcenters') {
        const { error: cascadeError } = await supabase
          .from('bookings')
          .update({ costcenter: name })
          .eq('costcenter_id', item.id)
        if (cascadeError) throw cascadeError
      }
      // locations: kein Text-Feld anderswo (rooms/profiles verweisen per FK, keine Kaskade noetig)

      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, name } : i)))
      cancelEdit()
    } catch (e) {
      alert('Umbenennen fehlgeschlagen.')
      console.error(e)
    } finally {
      setRenaming(false)
    }
  }

  return (
    <div className="border border-neutral-200 dark:border-neutral-800 rounded">
      <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 text-xs font-mono uppercase text-lime-700 dark:text-lime-400">
        {title}
      </div>
      <div className="p-4">
        {items.length > 6 && (
          <input
            type="text"
            aria-label={`${title} suchen`} value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Suche..."
            className="input w-full mb-3"
          />
        )}
        <div className="flex gap-2 mb-3">
          <input
            type="text"
            aria-label={placeholder} value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && add()}
            placeholder={placeholder}
            className="input flex-1"
          />
          <button className="btn-primary" onClick={add} disabled={busy} aria-label={`${title}: hinzufügen`}>
            +
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {filteredItems.map((i) =>
            editingId === i.id ? (
              <span
                key={i.id}
                className="inline-flex items-center gap-1 bg-neutral-200 dark:bg-neutral-800 rounded-full pl-1 pr-1 py-1"
              >
                <input
                  autoFocus
                  aria-label="Neuer Name" value={editValue}
                  onChange={(e) => setEditValue(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') confirmRename(i)
                    if (e.key === 'Escape') cancelEdit()
                  }}
                  className="bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 rounded-full px-3 py-0.5 text-sm w-40"
                  disabled={renaming}
                />
                <button
                  onClick={() => confirmRename(i)}
                  disabled={renaming}
                  className="w-11 h-11 md:w-7 md:h-7 rounded-full hover:bg-neutral-300 dark:hover:bg-neutral-700 text-lime-700 dark:text-lime-400"
                  title="Speichern" aria-label="Speichern">
                  ✓
                </button>
                <button
                  onClick={cancelEdit}
                  disabled={renaming}
                  className="w-11 h-11 md:w-7 md:h-7 rounded-full hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-500 dark:text-neutral-400"
                  title="Abbrechen" aria-label="Abbrechen">
                  ✕
                </button>
              </span>
            ) : (
              <span
                key={i.id}
                className="inline-flex items-center gap-2 bg-neutral-200 dark:bg-neutral-800 rounded-full pl-3 pr-1.5 py-1 text-sm"
              >
                {i.name}
                <button
                  onClick={() => startEdit(i)}
                  className="w-11 h-11 md:w-7 md:h-7 rounded-full hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-500 dark:text-neutral-400"
                  title="Umbenennen" aria-label={`${i.name} umbenennen`}>
                  ✎
                </button>
                <button
                  onClick={() => remove(i)}
                  className="w-11 h-11 md:w-7 md:h-7 rounded-full hover:bg-neutral-300 dark:hover:bg-neutral-700 text-neutral-500 dark:text-neutral-400"
                  title="Löschen" aria-label={`${i.name} löschen`}>
                  ✕
                </button>
              </span>
            )
          )}
          {filteredItems.length === 0 && (
            <span className="text-xs text-neutral-600 dark:text-neutral-400">
              {items.length === 0 ? 'Noch keine Einträge.' : 'Keine Treffer für diese Suche.'}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
