/** Heutiges Datum als JJJJ-MM-TT in Ortszeit. toISOString() liefert UTC und damit nachts den Vortag. */
export function heuteIso(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}
