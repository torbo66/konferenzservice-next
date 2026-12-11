# Sichert Schema und Daten der Supabase-Datenbank in eine Datei.
# Aufruf:  .\skripte\datenbank-sichern.ps1
#
# Voraussetzung: Node.js ist installiert (npx holt die Supabase-CLI selbst).
# Beim ersten Mal fragt die CLI nach Anmeldung und Datenbankpasswort.
#
# NICHT GETESTET: Dieses Skript wurde geschrieben, aber nie auf diesem Rechner
# ausgefuehrt. Beim ersten Lauf bitte die Ausgabe pruefen.

$ErrorActionPreference = 'Stop'

$projekt = 'esqztdytskljgksvxesu'
$ordner  = Join-Path $env:USERPROFILE 'Projekte\Konferenzservice\datenbank-sicherungen'
$stempel = Get-Date -Format 'yyyy-MM-dd_HHmm'

New-Item -ItemType Directory -Force -Path $ordner | Out-Null

$schemaDatei = Join-Path $ordner "$stempel`_schema.sql"
$datenDatei  = Join-Path $ordner "$stempel`_daten.sql"

Write-Host "Melde bei Supabase an, falls noetig..." -ForegroundColor Cyan
npx --yes supabase login
npx --yes supabase link --project-ref $projekt

Write-Host "Sichere Schema nach $schemaDatei" -ForegroundColor Cyan
npx --yes supabase db dump --linked -f $schemaDatei

Write-Host "Sichere Daten nach $datenDatei" -ForegroundColor Cyan
npx --yes supabase db dump --linked --data-only -f $datenDatei

Write-Host ""
Write-Host "Fertig. Dateien liegen in $ordner" -ForegroundColor Green
Get-ChildItem $ordner | Sort-Object LastWriteTime -Descending | Select-Object -First 4 Name, Length, LastWriteTime
