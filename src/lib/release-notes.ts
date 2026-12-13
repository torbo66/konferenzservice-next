/**
 * Release Notes der App.
 *
 * PFLEGE: Bei jeder Änderung, die ausgerollt wird, hier einen Eintrag ergänzen
 * und die Version in package.json anheben (gleiche Nummer). Neueste Version
 * steht oben. Wir bleiben bei 2.2.x und zaehlen nur die dritte Stelle hoch.
 */

export interface ReleaseNote {
  version: string
  /** Datum im Format TT.MM.JJJJ */
  date: string
  changes: string[]
}

export const RELEASE_NOTES: ReleaseNote[] = [
  {
    version: '2.2.22',
    date: '13.12.2026',
    changes: [
      'In den Einstellungen sehen nur noch Administratoren die automatische Abmeldung, die Schnellauswahl und den Datenexport. Alle anderen sehen dort nur noch die Passwortänderung. Die automatische Abmeldung gilt für alle weiterhin, sie ist nur nicht mehr sichtbar.',
    ],
  },
  {
    version: '2.2.21',
    date: '13.12.2026',
    changes: [
      'In den Buchungskarten stehen Standort, Kostenstelle, Teilnehmer und Positionen jetzt in normaler Schriftgröße in der Zeile mit Datum und Uhrzeit. Auf dem Handy bricht die Angabe in die nächste Zeile um.',
      'Die Knöpfe der Karte sind auf iPad und Laptop schmaler und werden nicht mehr über die ganze Breite gezogen. Löschen steht rechts abgesetzt.',
    ],
  },
  {
    version: '2.2.20',
    date: '13.12.2026',
    changes: [
      'Buchungen, Übersicht und Kalender zeigen die Karten mit der Symbolreihe jetzt auch auf dem iPad im Querformat und auf kleineren Laptops. Die Knöpfe stehen dort nebeneinander unter jedem Eintrag, statt sich in der Tabelle zu stapeln. Die Tabelle erscheint erst auf breiten Bildschirmen ab 1536 Pixeln.',
    ],
  },
  {
    version: '2.2.19',
    date: '13.12.2026',
    changes: [
      'Auf dem iPad im Querformat passt die Buchungstabelle jetzt ins Bild. Die Aktionen dürfen umbrechen, "Zurück" ist nur noch ein Pfeil, und "Beenden" wird nicht mehr abgeschnitten.',
    ],
  },
  {
    version: '2.2.18',
    date: '13.12.2026',
    changes: [
      'In den Buchungskarten heißt der Knopf jetzt "Ändern" statt "Bearbeiten". Bei fünf Knöpfen in einer Reihe wurde das längere Wort abgeschnitten.',
    ],
  },
  {
    version: '2.2.17',
    date: '13.12.2026',
    changes: [
      'In den Buchungskarten stehen alle Aktionen in einer Reihe mit Symbol und Beschriftung wie in der unteren Leiste: Starten bzw. Beenden bzw. Abrechnen, Zurück, Bearbeiten, Drucken und Löschen. Löschen ist rot und steht ganz rechts.',
    ],
  },
  {
    version: '2.2.16',
    date: '13.12.2026',
    changes: [
      'Die Reiter unter Stammdaten stehen auf dem Handy in einer Reihe und lassen sich seitlich wischen, statt sich über mehrere Zeilen zu verteilen.',
      'In den Buchungskarten steht Löschen jetzt abgesetzt in einer eigenen Zeile, damit man es nicht versehentlich neben Bearbeiten trifft.',
      'Beträge und Preise stehen in den Tabellen am Rechner rechtsbündig.',
      'Aktive Produkte sind in der Tabelle nur noch mit einem grünen Punkt markiert, nur inaktive tragen ein Etikett.',
    ],
  },
  {
    version: '2.2.15',
    date: '13.12.2026',
    changes: [
      'Neue Passwörter brauchen jetzt Groß- und Kleinbuchstaben, eine Ziffer und ein Sonderzeichen. Die App sagt vorher, was fehlt, statt eine unklare Fehlermeldung vom Server zu zeigen.',
    ],
  },
  {
    version: '2.2.14',
    date: '13.12.2026',
    changes: [
      'Die untere Leiste auf Handy und Tablet zeigt jetzt Symbole und passt komplett ins Bild. Vorher waren sieben Einträge zu breit und wurden abgeschnitten.',
      'Stammdaten und Einstellungen stehen für Administratoren unter "Sonstiges". Ein Tipp öffnet die Auswahl, ein Tipp daneben schließt sie wieder.',
      'Die Kopfzeile auf dem Handy ist aufgeräumt: Der Standort wird nicht mehr abgeschnitten, Abmelden ist ein Symbol.',
      'Stammdaten bleiben in der Navigation markiert, auch wenn man in einer Unterseite wie Benutzer oder Produkte ist.',
    ],
  },
  {
    version: '2.2.13',
    date: '13.12.2026',
    changes: [
      'Abrechnung, Produkte, Benutzer und Konferenzräume werden auf Handy und Tablet als Karten gezeigt. Vorher waren es Tabellen, bei denen man seitlich wischen musste und ausgerechnet Produktname und Benutzername aus dem Bild verschwanden.',
      'Beträge stehen jetzt überall in deutscher Schreibweise, also 23,50 € statt 23.50 €.',
      'Datumsangaben in Abrechnung und Buchungsliste erscheinen als 27.07.2026 statt 2026-07-27.',
    ],
  },
  {
    version: '2.2.12',
    date: '12.12.2026',
    changes: [
      'Die Service-Ansicht ist neu gestaltet: Umschalter für Liefern und Verbrauch, offene Buchungen nach Tagen, Uhrzeit vorn.',
      'Buchungen öffnen sich als Blatt von unten, die Hauptaktion ist ein großer Knopf.',
      'Den Verbrauch erfasst du mit Plus und Minus oder tippst die Zahl ein.',
      'Die Rolle Service hat unten eine Leiste mit Symbolen.',
    ],
  },
  {
    version: '2.2.11',
    date: '12.12.2026',
    changes: [
      'Eine Buchung lässt sich nicht mehr speichern, wenn "Bis" nicht nach "Von" liegt.',
      'Kurz nach Mitternacht ist als Datum jetzt der richtige Tag vorbelegt, auch im Namen der CSV-Datei.',
    ],
  },
  {
    version: '2.2.10',
    date: '12.12.2026',
    changes: [
      'Auf Handy und Tablet werden Buchungen als Karten angezeigt, nichts läuft mehr aus dem Bild.',
      'Eine geänderte Buchung wird erst nach Rückfrage verworfen.',
      'Fenster lassen sich mit Esc schließen, die Tastatur bleibt im Fenster.',
      'Die App nutzt die Schrift des Geräts. Filter und Eingabefelder haben wieder die vorgesehene Breite.',
      'Knöpfe reagieren sichtbar beim Antippen.',
      'Hell oder Dunkel richtet sich nach dem Gerät, solange nichts selbst gewählt wurde.',
      'Der gewählte Tag im Kalender ist auch im hellen Modus erkennbar.',
    ],
  },
  {
    version: '2.2.9',
    date: '12.12.2026',
    changes: [
      'Status lässt sich zurücknehmen: bei Buchungen "Starten" und "Beenden", im Service "Vorbereitet" und "Ausgeliefert".',
      'Schlägt ein Statuswechsel oder das Löschen fehl, erscheint jetzt eine Meldung.',
      'Vor dem Löschen einer Buchung werden Raum und Datum angezeigt.',
      'Service: Die Karten lassen sich auch mit der Tastatur öffnen.',
      'Besser lesbare Schrift bei Status, Hinweisen und leeren Listen.',
      'Größere Knöpfe zum Bearbeiten, Löschen, Schließen und Blättern, vor allem am Handy.',
      'Vorlesefunktion: Felder und Symbol-Knöpfe haben jetzt Namen.',
    ],
  },
  {
    version: '2.2.8',
    date: '11.12.2026',
    changes: [
      'Fehlt die Verbindung, erscheint oben ein Warnbalken.',
      'Service: Lieferstatus und Verbrauch meldeten bisher nichts, wenn das Speichern fehlschlug. Jetzt kommt eine deutliche Meldung, das Fenster bleibt offen und die Eingaben bleiben erhalten.',
      'Die automatische Abmeldung pausiert, solange keine Verbindung besteht. Sonst würde man ausgesperrt, ohne sich neu anmelden zu können.',
    ],
  },
  {
    version: '2.2.7',
    date: '11.12.2026',
    changes: [
      'Nur intern, keine Änderung in der Oberfläche: Projektdokumentation ergänzt (DOKUMENTATION.md und README.md).',
    ],
  },
  {
    version: '2.2.6',
    date: '11.12.2026',
    changes: [
      'Nur intern, keine Änderung in der Oberfläche: Skripte für Freigabe, Rücksprung auf eine ältere Version und Datenbanksicherung, dazu die Anleitung FREIGABE.md.',
    ],
  },
  {
    version: '2.2.5',
    date: '11.12.2026',
    changes: [
      'Zurückgesetzte Passwörter werfen den Nutzer jetzt überall raus. Vorher blieb er auf offenen Geräten angemeldet, obwohl das Passwort schon geändert war.',
      'Beim eigenen Passwortwechsel in den Einstellungen werden alle anderen Geräte abgemeldet. Das Gerät, an dem man gerade arbeitet, bleibt angemeldet.',
    ],
  },
  {
    version: '2.2.4',
    date: '11.12.2026',
    changes: [
      'Beim erzwungenen Passwortwechsel nach dem ersten Anmelden wird zusätzlich das aktuelle Passwort abgefragt. Damit funktioniert die Seite auch, wenn Supabase diese Abfrage serverseitig verlangt.',
    ],
  },
  {
    version: '2.2.3',
    date: '11.12.2026',
    changes: [
      'Neue Passwörter brauchen mindestens 10 Zeichen und ein Sonderzeichen. Gilt beim Ändern in den Einstellungen und beim erzwungenen Wechsel nach dem ersten Anmelden. Bestehende Passwörter bleiben gültig, bis sie geändert werden.',
    ],
  },
  {
    version: '2.2.2',
    date: '11.12.2026',
    changes: [
      'Einstellungen: Jeder kann sein eigenes Passwort selbst ändern. Dafür wird das aktuelle Passwort abgefragt. Bisher ging das nur, wenn die App den Wechsel beim ersten Anmelden erzwungen hat.',
    ],
  },
  {
    version: '2.2.1',
    date: '11.12.2026',
    changes: [
      'Benutzerverwaltung: Knopf "PW" setzt das Passwort eines Nutzers zurück. Das neue Passwort wird einmalig angezeigt und lässt sich kopieren. Der Nutzer muss es beim nächsten Anmelden ändern.',
      'Beim Anlegen eines Benutzers wird das erzeugte Startpasswort jetzt angezeigt. Vorher war es nur in der Datenbank und für niemanden sichtbar.',
      'Der Hinweis im Anlegen-Fenster nannte ein festes Standardpasswort, das so nicht vergeben wird. Text korrigiert.',
    ],
  },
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
