/**
 * Einheitliche Anzeige von Geld und Datum, deutsch.
 * Nur für die Anzeige. Gerechnet und gespeichert wird weiter mit Zahlen
 * und mit Datum im Format JJJJ-MM-TT.
 */

const EURO = new Intl.NumberFormat('de-DE', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** 23.5 wird zu "23,50 €" */
export function euro(betrag: number | null | undefined): string {
  return `${EURO.format(betrag ?? 0)} €`
}

/** 23.5 wird zu "23,50", ohne Währung */
export function zahl(betrag: number | null | undefined): string {
  return EURO.format(betrag ?? 0)
}

/** "2026-07-27" wird zu "27.07.2026" */
export function datumDe(iso: string | null | undefined): string {
  if (!iso) return ''
  const teile = iso.slice(0, 10).split('-')
  if (teile.length !== 3) return iso
  const [jahr, monat, tag] = teile
  return `${tag}.${monat}.${jahr}`
}

/** "2026-07-27" wird zu "Mo. 27.07.2026" */
export function datumMitTagDe(iso: string | null | undefined): string {
  if (!iso) return ''
  const d = new Date(iso.slice(0, 10) + 'T00:00:00')
  if (Number.isNaN(d.getTime())) return datumDe(iso)
  const wochentag = new Intl.DateTimeFormat('de-DE', { weekday: 'short' }).format(d)
  return `${wochentag} ${datumDe(iso)}`
}

/** "14:30:00" wird zu "14:30" */
export function uhrzeit(wert: string | null | undefined): string {
  return wert ? wert.slice(0, 5) : ''
}
