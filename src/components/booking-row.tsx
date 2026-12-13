import type { Booking, Role, Room } from '@/lib/types'
import { datumDe, uhrzeit } from '@/lib/format'

const STATUS_LABEL: Record<string, string> = {
  pending: 'Ausstehend',
  active: 'Aktiv',
  done: 'Abgeschl.',
  billed: 'Abgerechnet',
}
const STATUS_CLASS: Record<string, string> = {
  pending: 'bg-neutral-200 dark:bg-neutral-700 text-neutral-700 dark:text-neutral-200',
  active: 'bg-lime-500/20 text-lime-800 dark:text-lime-400',
  done: 'bg-blue-500/20 text-blue-800 dark:text-blue-400',
  billed: 'bg-neutral-300 dark:bg-neutral-600 text-neutral-700 dark:text-neutral-300',
}

export function nextStatus(s: string) {
  return s === 'pending' ? 'active' : s === 'active' ? 'done' : 'billed'
}
export function nextStatusLabel(s: string) {
  return s === 'pending' ? '▶ Starten' : s === 'active' ? '■ Beenden' : s === 'done' ? '€ Abrechnen' : ''
}
export function previousStatus(s: string) {
  return s === 'active' ? 'pending' : s === 'done' ? 'active' : null
}
export function roomLocationName(rooms: Room[], locations: { id: number; name: string }[], roomName: string) {
  const r = rooms.find((x) => x.name === roomName)
  if (!r?.location_id) return '—'
  return locations.find((l) => l.id === r.location_id)?.name ?? '—'
}

export function BookingRow({
  booking,
  rooms,
  locations,
  role,
  compact,
  onEdit,
  onAdvanceStatus,
  onRevertStatus,
  onDelete,
  onPrint,
}: {
  booking: Booking
  rooms: Room[]
  locations: { id: number; name: string }[]
  role: Role
  compact: boolean
  onEdit: (b: Booking) => void
  onAdvanceStatus: (b: Booking) => void
  onRevertStatus: (b: Booking) => void
  onDelete: (b: Booking) => void
  onPrint: (b: Booking) => void
}) {
  const b = booking
  const isAdmin = role === 'admin'
  const locked = b.status === 'billed' && !isAdmin
  const count = b.products?.reduce((s, p) => s + p.qty, 0) ?? 0
  const loc = roomLocationName(rooms, locations, b.room)

  const actions = (
    <div className="flex gap-1.5">
      {!locked && (
        <button className="btn-secondary" onClick={() => onEdit(b)} aria-label="Buchung bearbeiten">
          ✎
        </button>
      )}
      <button className="btn-secondary" onClick={() => onPrint(b)} aria-label="Buchung drucken">
        🖶
      </button>
      {previousStatus(b.status) && (
        <button
          className="btn-secondary whitespace-nowrap"
          aria-label={`Status zurück auf ${STATUS_LABEL[previousStatus(b.status)!]}`}
          title={`Zurück auf ${STATUS_LABEL[previousStatus(b.status)!]}`}
          onClick={() => onRevertStatus(b)}
        >
          ↩ Zurück
        </button>
      )}
      {!locked && b.status !== 'billed' && (
        <button className="btn-secondary" onClick={() => onAdvanceStatus(b)}>
          {nextStatusLabel(b.status)}
        </button>
      )}
      {!locked && (
        <button className="btn-danger" onClick={() => onDelete(b)} aria-label="Buchung löschen">
          ✕
        </button>
      )}
      {locked && <span className="text-xs text-neutral-600 dark:text-neutral-400 self-center">🔒 gesperrt</span>}
    </div>
  )

  if (compact) {
    return (
      <tr className="border-b border-neutral-200 dark:border-neutral-800">
        <td className="py-2 px-2">{b.room}</td>
        <td className="py-2 px-2 font-mono text-xs text-neutral-500 dark:text-neutral-400">{loc}</td>
        <td className="py-2 px-2 font-mono text-xs text-neutral-500 dark:text-neutral-400">
          {datumDe(b.date)} {uhrzeit(b.time_from)}–{uhrzeit(b.time_to)}
        </td>
        <td className="py-2 px-2">{b.costcenter}</td>
        <td className="py-2 px-2 font-mono text-xs">{b.participants}</td>
        <td className="py-2 px-2 font-mono text-xs">{count} Pos.</td>
        <td className="py-2 px-2">
          <span className={`text-xs px-2 py-0.5 rounded ${STATUS_CLASS[b.status]}`}>
            {STATUS_LABEL[b.status]}
          </span>
        </td>
        <td className="py-2 px-2">{actions}</td>
      </tr>
    )
  }

  return (
    <tr className="border-b border-neutral-200 dark:border-neutral-800">
      <td className="py-2 px-2 font-mono text-xs text-neutral-600 dark:text-neutral-400">#{b.id}</td>
      <td className="py-2 px-2">{b.room}</td>
      <td className="py-2 px-2 font-mono text-xs text-neutral-500 dark:text-neutral-400">{loc}</td>
      <td className="py-2 px-2 font-mono text-xs text-neutral-500 dark:text-neutral-400">{datumDe(b.date)}</td>
      <td className="py-2 px-2 font-mono text-xs text-neutral-500 dark:text-neutral-400">{b.time_from?.slice(0, 5)}</td>
      <td className="py-2 px-2 font-mono text-xs text-neutral-500 dark:text-neutral-400">{b.time_to?.slice(0, 5)}</td>
      <td className="py-2 px-2">{b.costcenter}</td>
      <td className="py-2 px-2 font-mono text-xs">{b.participants}</td>
      <td className="py-2 px-2 font-mono text-xs">{count} Pos.</td>
      <td className="py-2 px-2">
        <span className={`text-xs px-2 py-0.5 rounded ${STATUS_CLASS[b.status]}`}>
          {STATUS_LABEL[b.status]}
        </span>
      </td>
      <td className="py-2 px-2">{actions}</td>
    </tr>
  )
}

export function BookingCard({
  booking: b,
  rooms,
  locations,
  role,
  onEdit,
  onAdvanceStatus,
  onRevertStatus,
  onDelete,
  onPrint,
}: Omit<Parameters<typeof BookingRow>[0], 'compact'>) {
  const locked = b.status === 'billed' && role !== 'admin'
  const count = b.products?.reduce((s, p) => s + p.qty, 0) ?? 0
  const zurueck = previousStatus(b.status)
  const knopf = 'btn-secondary min-h-11 whitespace-nowrap'

  return (
    <li className="p-3">
      <div className="flex items-start justify-between gap-2">
        <div className="font-bold min-w-0 break-words">{b.room}</div>
        <span className={`text-xs px-2 py-0.5 rounded shrink-0 ${STATUS_CLASS[b.status]}`}>
          {STATUS_LABEL[b.status]}
        </span>
      </div>
      <div className="text-sm mt-1">
        {new Date(b.date + 'T00:00:00').toLocaleDateString('de-DE', {
          weekday: 'short',
          day: '2-digit',
          month: '2-digit',
          year: 'numeric',
        })}
        , {b.time_from?.slice(0, 5)}–{b.time_to?.slice(0, 5)}
      </div>
      <div className="text-xs text-neutral-600 dark:text-neutral-400 mt-1">
        {roomLocationName(rooms, locations, b.room)} · {b.costcenter} · {b.participants} Teilnehmer ·{' '}
        {count} Pos.
      </div>
      <div className="flex flex-wrap gap-2 mt-3">
        {!locked && b.status !== 'billed' && (
          <button className={knopf} onClick={() => onAdvanceStatus(b)}>
            {nextStatusLabel(b.status)}
          </button>
        )}
        {zurueck && (
          <button
            className={knopf}
            aria-label={`Status zurück auf ${STATUS_LABEL[zurueck]}`}
            onClick={() => onRevertStatus(b)}
          >
            ↩ Zurück
          </button>
        )}
        {!locked && (
          <button className={knopf} onClick={() => onEdit(b)}>
            Bearbeiten
          </button>
        )}
        <button className={knopf} onClick={() => onPrint(b)}>
          Drucken
        </button>
        {locked && <span className="text-xs text-neutral-600 dark:text-neutral-400 self-center">🔒 gesperrt</span>}
      </div>
      {!locked && (
        <div className="flex justify-end mt-3 pt-3 border-t border-neutral-200 dark:border-neutral-800">
          <button className="btn-danger min-h-11" onClick={() => onDelete(b)}>
            Löschen
          </button>
        </div>
      )}
    </li>
  )
}
