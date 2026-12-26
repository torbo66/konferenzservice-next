# Freigabe, Sicherung und Rücksprung

Kurzanleitung für den Alltag. Alle Befehle im Ordner `konferenzservice-next`, in PowerShell.

## Eine Änderung einspielen

```
git pull
git am "C:\Users\torst\Projekte\Konferenzservice\<name>.patch"
git push
```

Wenn `git am` mit Konflikten abbricht, war der Patch meist schon drin. Dann `git am --abort`
und mit `git log --oneline -3` nachsehen, was tatsächlich auf main liegt.

## Freigabe markieren

Nach erfolgreichem Deploy und kurzem Test:

```
.\skripte\freigabe.ps1
```

Das Skript liest die Version aus der `package.json` und setzt im Repo eine Marke, zum Beispiel
`v2.2.5`. Es prüft vorher, ob der Arbeitsstand sauber ist und ob main mit GitHub übereinstimmt.

Alle Freigaben anzeigen:

```
git tag --list "v*" --sort=-v:refname
```

## Zurück auf eine ältere Version

```
.\skripte\ruecksprung.ps1 v2.2.3
```

Das Skript zeigt erst, was sich ändern würde, und fragt nach. Danach setzt es den Inhalt von main
auf die alte Version und pusht. Hostinger baut automatisch neu.

Wichtig: Es wird nichts überschrieben und nichts erzwungen. Der Rücksprung ist ein ganz normaler
neuer Commit. Du kannst ihn mit `git revert HEAD` wieder zurücknehmen.

Ebenfalls wichtig: Zurück geht nur der Code. Änderungen an der Datenbank, etwa neue Spalten oder
geänderte Funktionen, bleiben bestehen. Wenn eine Version Datenbank und Code gleichzeitig geändert
hat, muss die Datenbank getrennt zurückgesetzt werden.

## Datenbank sichern

```
.\skripte\datenbank-sichern.ps1
```

Legt drei Dateien in `Projekte\Konferenzservice\datenbank-sicherungen` ab: Schema, Benutzerkonten
und Daten. Das Skript nutzt `pg_dump` ab Version 17 (PostgreSQL Command Line Tools) und fragt nach
dem Datenbankpasswort. Docker und die Supabase-CLI braucht es nicht.

Die Dateien enthalten persönliche Daten und Passwort-Hashes. Nicht ins Repo legen und nicht
weitergeben. Zurückspielen in der Reihenfolge Schema, Konten, Daten.

Der Free-Plan von Supabase enthält keine automatischen Sicherungen, die man per Klick
zurückspielen kann. Diese Dateien sind also die einzige Sicherung. Sinnvoll vor jeder Änderung an
Tabellen oder Funktionen und sonst gelegentlich.

Zurückspielen geht nur mit `psql`, Datei für Datei, nicht im SQL-Editor des Dashboards. Das ist
Handarbeit und sollte nur im Ernstfall passieren.

## Wenn gar nichts mehr geht

1. Steht die App? Dann im Hostinger-Panel nachsehen, ob der letzte Build fehlgeschlagen ist.
2. Lief der Build durch, aber die App ist kaputt: `.\skripte\ruecksprung.ps1` auf die letzte
   funktionierende Marke.
3. Kommst du nicht mehr in die App: im Supabase-SQL-Editor das Passwort direkt setzen, siehe
   unten.
4. Ist die Datenbank beschädigt: letzte Sicherung einspielen.

Passwort im Notfall direkt setzen, im SQL-Editor:

```sql
update auth.users
set encrypted_password = extensions.crypt('NeuesPasswort', extensions.gen_salt('bf')),
    updated_at = now()
where email = 'torsten.bode@gmx.com';
```
