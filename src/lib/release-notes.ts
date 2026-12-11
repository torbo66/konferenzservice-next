/**
 * Release Notes der App.
 *
 * PFLEGE: Bei jeder Änderung, die ausgerollt wird, hier einen Eintrag ergänzen
 * und die Version in package.json anheben (gleiche Nummer). Neueste Version
 * steht oben. Schema: major.minor.patch
 *   major  grosse Umbauten
 *   minor  neue Funktionen
 *   patch  Fehlerbehebungen und Kleinigkeiten
 */

export interface ReleaseNote {
  version: string
  /** Datum im Format TT.MM.JJJJ */
  date: string
  changes: string[]
}

export const RELEASE_NOTES: ReleaseNote[] = [
  {
    version: '2.2.0',
    date: '11.12.2026',
    changes: [
      'Release Notes: Klick auf die Versionsnummer zeigt, was sich in den Versionen geändert hat.',
    ],
  },
  {
    version: '2.1.0',
    date: '11.12.2026',
    changes: [
      'Automatische Abmeldung nach der in den Einstellungen hinterlegten Zeit. Eine Minute vorher kommt ein Hinweis mit der Restzeit und dem Button "Angemeldet bleiben".',
      'Ansicht für Handy und Tablet: Titelzeile oben, Navigation unten, kleinere Seitenränder.',
      'Tabellen bei Konferenzräumen, Produkten und Benutzern lassen sich auf schmalen Bildschirmen seitlich scrollen.',
    ],
  },
  {
    version: '2.0.0',
    date: '11.12.2026',
    changes: [
      'Neue Zählung ab 2.0.0 für die Next.js-Fassung der App.',
      'Die Versionsnummer kommt jetzt aus dem Programmcode statt aus der Datenbank und steht unter dem Titel, zusammen mit Build-Zeitpunkt und Commit.',
      'Das Feld zum manuellen Pflegen der Version in den Einstellungen ist entfallen.',
    ],
  },
]
