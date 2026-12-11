<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# KonferenzService: Release Notes pflegen

Jede Änderung, die ausgerollt wird, braucht zwei Dinge:

1. Version in `package.json` (und `package-lock.json`, die ersten beiden `"version"`-Felder) anheben. Wir bleiben bei 2.2.x und zählen nur die dritte Stelle hoch: 2.2.1, 2.2.2, 2.2.3. Ein Sprung auf 2.3.0 oder 3.0.0 nur nach Absprache.
2. Einen Eintrag in `src/lib/release-notes.ts` mit derselben Versionsnummer, dem Datum und je einem Punkt pro Änderung, in verständlichem Deutsch für Anwender. Neueste Version steht oben.

Die Anzeige in der App liest beides automatisch. Ohne Eintrag fehlt die Version in den Release Notes.

# KonferenzService: Freigaben und Rücksprung

Nach jedem erfolgreichen Deploy wird der Stand mit `skripte\freigabe.ps1` markiert (Marke `v<version>`).
Der Rücksprung auf eine ältere Version läuft über `skripte\ruecksprung.ps1 v2.2.3`: er erzeugt einen
normalen neuen Commit, kein Force-Push, keine umgeschriebene Historie. Details in `FREIGABE.md`.

Datenbankänderungen werden dadurch nicht zurückgenommen. Vor jeder Migration gehört eine Sicherung
mit `skripte\datenbank-sichern.ps1` dazu, der Free-Plan von Supabase hat keine eigene.
