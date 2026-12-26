# KonferenzService — Projektdokumentation

Stand: 11.12.2026, Version 2.2.6

## Was die App macht

Bestellung und Abrechnung von Bewirtung für Konferenzräume in der Betriebsgastronomie. Ein
Mitarbeiter bucht für einen Raum, eine Uhrzeit und eine Kostenstelle die gewünschten Produkte. Der
Service sieht daraus seine Liste für den Tag, hakt Lieferung und Verbrauch ab und druckt sie bei
Bedarf. Die Abrechnung fasst die Buchungen zusammen.

Drei Rollen:

| Rolle | Sieht |
|---|---|
| admin | alles, inklusive Stammdaten und Benutzerverwaltung, über alle Standorte |
| user | Übersicht, Buchungen, Kalender, Abrechnung, Einstellungen, nur eigener Standort |
| service | Kalender, Service, Einstellungen, nur eigener Standort |

Standorte steuern die Sichtbarkeit: Wer kein Admin ist, sieht nur Räume und Buchungen des eigenen
Standorts. Ohne zugewiesenen Standort sieht ein Nutzer nichts.

## Wo das Ganze läuft

| Teil | Wo |
|---|---|
| App | torbo.tech, gehostet bei Hostinger, Node 22 |
| Quellcode | GitHub `torbo66/konferenzservice-next`, Branch `main` |
| Datenbank und Anmeldung | Supabase, Projekt `esqztdytskljgksvxesu`, Region eu-west-1, Postgres 17 |
| Lokaler Arbeitsordner | `C:\Users\torst\Projekte\konferenzservice-next` |
| Patches von Claude | `C:\Users\torst\Projekte\Konferenzservice\` |

Hostinger baut automatisch neu, sobald etwas auf `main` gepusht wird.

Vorgänger war eine einzelne HTML-Datei im Repo `torbo66/konferenzservice`, zuletzt V1.31.0021. Sie
wird nicht mehr genutzt und soll archiviert werden. Sie hängt an derselben Datenbank, deshalb nicht
versehentlich wieder in Betrieb nehmen.

## Technik

Next.js 16.5.1 mit App Router und Turbopack, React 19.2.4, Tailwind CSS 4, TypeScript,
`@supabase/ssr` für die Anmeldung über Cookies.

```
src/
  app/
    (app)/            geschützter Bereich, nur angemeldet
      layout.tsx      Seitenleiste, Hauptbereich, automatische Abmeldung
      sidebar.tsx     Navigation, Version, Abmelden, Hell/Dunkel
      uebersicht/ buchungen/ kalender/ abrechnung/ service/ einstellungen/
      stammdaten/     nur Admin: Produkte, Kategorien, Räume, Standorte, Kostenstellen, Benutzer
    login/            Anmeldung
    passwort-aendern/ erzwungener Wechsel nach dem ersten Anmelden
    globals.css       Farben, Eingabefelder, Knöpfe
  components/         Masken, Tabellen, Fenster
  lib/
    data.ts           Lesen aus Supabase auf dem Server
    types.ts          Typen
    version.ts        Version, Build-Zeit, Commit
    release-notes.ts  Änderungsliste, siehe unten
    password-policy.ts Passwortregeln
    supabase/         Client für Browser und Server
  proxy.ts            Middleware: prüft Anmeldung, leitet zum Passwortwechsel
next.config.ts        Security-Header, Version und Build-Zeit, Hostinger-Build-Fix
skripte/              PowerShell: Freigabe, Rücksprung, Datenbanksicherung
```

Zwei Umgebungsvariablen werden gebraucht, lokal in `.env.local`, bei Hostinger in den
Projekteinstellungen:

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_ANON_KEY
```

Version, Build-Zeitpunkt und Commit setzt `next.config.ts` beim Bauen selbst zusammen.

## Anmeldung und Passwörter

Angemeldet wird mit Benutzername, nicht mit E-Mail. Die Datenbankfunktion `login_email_fuer`
übersetzt den Benutzernamen in die hinterlegte E-Mail, damit Supabase damit arbeiten kann.

Legt ein Admin einen Benutzer an, erzeugt die Datenbank ein zufälliges Passwort aus 14 Zeichen und
setzt das Kennzeichen `must_change_password`. Das Passwort wird einmalig im Fenster angezeigt. Beim
ersten Aufruf landet der Nutzer auf `/passwort-aendern` und kommt erst weiter, wenn er ein eigenes
gesetzt hat.

Zurücksetzen geht in Stammdaten, Benutzer, über den Knopf "PW". Dabei werden alle Anmeldungen
dieses Nutzers beendet, er fliegt also überall raus. Sein eigenes Passwort ändert jeder in den
Einstellungen, dort wird das alte abgefragt und alle anderen Geräte werden abgemeldet.

Regeln für neue Passwörter: mindestens 10 Zeichen und mindestens ein Sonderzeichen, geprüft in
`src/lib/password-policy.ts`. In Supabase stehen zusätzlich Mindestlänge 10 und "Letters and
digits". Die App ist damit bewusst strenger als der Server, umgekehrt würde der Server Dinge
ablehnen, die die Oberfläche durchgelassen hat.

Automatische Abmeldung nach Untätigkeit, Dauer in den Einstellungen, Standard 30 Minuten. Eine
Minute vorher erscheint ein Hinweis mit Restzeit. Die Prüfung läuft im Browser, mehrere Tabs teilen
sich den Zeitpunkt der letzten Aktivität.

Ein "Passwort vergessen" auf der Anmeldeseite gibt es nicht, dafür müsste Supabase E-Mails
verschicken können. Wer ausgesperrt ist, wendet sich an einen Admin. Sind beide Admin-Konten
gesperrt, hilft nur das direkte Setzen im SQL-Editor, siehe `FREIGABE.md`.

## Datenbank

Tabellen der App, alle mit aktivem Row Level Security:

| Tabelle | Inhalt |
|---|---|
| `profiles` | Benutzer: username, vorname, nachname, email, role, location_id, must_change_password |
| `locations` | Standorte |
| `rooms` | Konferenzräume, hängen an einem Standort |
| `costcenters` | Kostenstellen |
| `categories` | Produktkategorien |
| `products` | Produkte: plu, name, category, unit, price, inactive |
| `bookings` | Buchungen: Raum, Kostenstelle, Datum, Zeit von/bis, Teilnehmer, Produkte, Status, Lieferstatus, Abrechnungsdaten |
| `settings` | eine Zeile: timeout, favorites, quick_select |
| `app_meta` | Altlast, enthielt früher die Versionsnummer. Wird nicht mehr gelesen und kann gelöscht werden. |

In derselben Datenbank liegen Tabellen eines anderen Vorhabens: `app_user`, `artikel`,
`artikel_preis`, `auftrag`, `auftrag_position`, `beleg`, `beleg_position`, `ruecklauf`,
`import_lauf`, `korrektur_log`, `verlauf`. Die gehören nicht zum KonferenzService und bleiben
unangetastet.

Funktionen, die die App aufruft:

| Funktion | Zweck | Aufrufbar für |
|---|---|---|
| `login_email_fuer(benutzername)` | Benutzername zu E-Mail, für die Anmeldung | anonym |
| `resolve_login_email(username)` | dasselbe, ältere Fassung | anonym |
| `meine_rolle()` | eigene Rolle | anonym |
| `admin_create_user(...)` | Benutzer anlegen, liefert Startpasswort | angemeldet, prüft intern auf Admin |
| `admin_update_user(...)` | Benutzer ändern | angemeldet, prüft intern auf Admin |
| `admin_delete_user(uuid)` | Benutzer löschen | angemeldet, prüft intern auf Admin |
| `admin_reset_password(uuid)` | Passwort zurücksetzen, Sitzungen beenden, liefert neues Passwort | angemeldet, prüft intern auf Admin |
| `mark_password_changed()` | Kennzeichen für Zwangswechsel löschen | angemeldet |
| `current_role_name()` | Rolle des Aufrufers, intern | angemeldet |
| `generate_initial_password(laenge)` | Zufallspasswort, intern | niemand direkt |

Alle `admin_`-Funktionen laufen mit erhöhten Rechten und prüfen selbst, ob der Aufrufer Admin ist.

## Versionen und Release Notes

Die Version steht in `package.json` und wird beim Bauen in die Anzeige übernommen. Sie erscheint
unter dem Titel in der Seitenleiste und auf der Anmeldeseite, zusammen mit Build-Zeit und dem
Kurzzeichen des Commits. Ein Klick auf die Version öffnet die Release Notes.

Bei jeder Änderung, die ausgerollt wird:

1. Version in `package.json` und `package-lock.json` anheben. Es bleibt bei 2.2.x, nur die dritte
   Stelle zählt hoch.
2. Eintrag in `src/lib/release-notes.ts` ergänzen, in Anwendersprache, neueste Version oben.

## Arbeiten am Code

```
npm install
npm run dev      # Entwicklung auf http://localhost:3000
npm run build    # muss fehlerfrei durchlaufen, bevor etwas gepusht wird
npm run lint
npm audit
```

Ablauf mit Claude: Claude baut die Änderung, prüft Build und Lint und legt einen Patch in
`Projekte\Konferenzservice\` ab. Einspielen:

```
git pull
git am "C:\Users\torst\Projekte\Konferenzservice\<name>.patch"
git push
```

Nach erfolgreichem Deploy den Stand markieren mit `.\skripte\freigabe.ps1`. Zurück auf eine ältere
Version geht mit `.\skripte\ruecksprung.ps1 v2.2.3`. Einzelheiten und das Vorgehen im Notfall
stehen in `FREIGABE.md`.

## Bekannte Lücken

- Es gibt keine automatischen Tests. Geprüft werden nur Build und Lint.
- In `src/components/theme-toggle.tsx` meldet ESLint einen Fehler, der von Anfang an drin ist. Der
  Build läuft trotzdem.
- Die drei Funktionen für die Anmeldung sind anonym aufrufbar. Damit kann jemand prüfen, ob ein
  Benutzername existiert, und bekommt die hinterlegte E-Mail. Das sollte enger gefasst werden.
- Der Schutz gegen bekannte geleakte Passwörter braucht den Supabase-Pro-Plan und ist deshalb aus.
- Der Free-Plan erlaubt zwei aktive Projekte, andere werden pausiert. Aktuell ist das
  Camper-Stausystem pausiert, damit der KonferenzService laufen kann.
- Automatische Sicherungen der Datenbank gibt es im Free-Plan nicht, nur das Skript von Hand.
- Die automatische Abmeldung läuft im Browser. Wer den Browser schließt, ohne sich abzumelden,
  bleibt bei Supabase angemeldet, bis die Sitzung von selbst endet.
- Die Funktionen seit Version 2.0.0 wurden nicht im Browser durchgeklickt, nur gebaut und gelesen.
- `app_meta` ist tot und kann gelöscht werden.
- `datenbank-sichern.ps1` lief am 26.12.2026 erfolgreich. Das Zurückspielen wurde noch nicht geprobt. Die
  übrigen Skripte unter `skripte/`: am 11.12.2026 noch nicht ausgeführt.
