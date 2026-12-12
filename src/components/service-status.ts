// Liefer- und Verbrauchsstatus der Service-Ansicht: Zeichen und Text, nie nur Farbe.
export const LIEFERSTATUS: Record<string, { text: string; zeichen: string; farbe: string }> = {
  offen: { text: 'Offen', zeichen: '○', farbe: 'var(--ios-offen)' },
  vorbereitet: { text: 'Vorbereitet', zeichen: '◐', farbe: 'var(--ios-vor)' },
  ausgeliefert: { text: 'Ausgeliefert', zeichen: '●', farbe: 'var(--ios-fertig)' },
}
