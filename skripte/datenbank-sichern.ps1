# Sichert die Supabase-Datenbank des KonferenzService mit pg_dump. Docker ist nicht noetig.
# Aufruf:  .\skripte\datenbank-sichern.ps1
#
# Voraussetzung: PostgreSQL-Werkzeuge ab Version 17 (Command Line Tools).
# Das Skript fragt nach dem Datenbankpasswort und speichert es nicht.
#
# Ergebnis: drei Dateien je Lauf
#   *_schema.sql  Tabellen, Funktionen, Regeln (Schema public)
#   *_konten.sql  Benutzerkonten (auth.users, auth.identities), enthaelt Passwort-Hashes
#   *_daten.sql   Daten (Schema public)
# Zurueckspielen in genau dieser Reihenfolge: schema, konten, daten.
# Die Dateien enthalten persoenliche Daten. Nicht ins Git-Repo legen und nicht weitergeben.

param(
    [string]$Ordner = (Join-Path $env:USERPROFILE 'Projekte\Konferenzservice\datenbank-sicherungen')
)

$ErrorActionPreference = 'Stop'

$projekt  = 'esqztdytskljgksvxesu'
$server   = @('aws-0-eu-west-1.pooler.supabase.com')
$benutzer = "postgres.$projekt"

# --- pg_dump suchen, mindestens Version 17 ---
$kandidaten = @()
$imPfad = Get-Command pg_dump -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
if ($imPfad) { $kandidaten += $imPfad.Source }
if ($env:ProgramFiles) {
    $kandidaten += Get-ChildItem (Join-Path $env:ProgramFiles 'PostgreSQL\*\bin\pg_dump.exe') -ErrorAction SilentlyContinue |
        ForEach-Object { $_.FullName }
}

$pgDump = $null
$beste  = 0
foreach ($k in $kandidaten) {
    $text = [string](& $k --version)
    if ($text -match '(\d+)(\.\d+)*' -and [int]$Matches[1] -ge 17 -and [int]$Matches[1] -gt $beste) {
        $pgDump = $k
        $beste  = [int]$Matches[1]
    }
}
if (-not $pgDump) {
    Write-Host 'pg_dump ab Version 17 wurde nicht gefunden.' -ForegroundColor Red
    Write-Host 'Bitte die PostgreSQL Command Line Tools installieren, danach PowerShell neu oeffnen.'
    exit 1
}
Write-Host "Benutze $pgDump (Version $beste)" -ForegroundColor Cyan

New-Item -ItemType Directory -Force -Path $Ordner | Out-Null
$stempel = Get-Date -Format 'yyyy-MM-dd_HHmmss'

$teile = @(
    @{ Name = 'schema'; Argumente = @('--schema-only', '--schema=public') },
    @{ Name = 'konten'; Argumente = @('--data-only', '--table=auth.users', '--table=auth.identities') },
    @{ Name = 'daten';  Argumente = @('--data-only', '--schema=public') }
)

$geheim = Read-Host 'Datenbankpasswort (Eingabe bleibt unsichtbar)' -AsSecureString
Write-Host "Eingegeben: $($geheim.Length) Zeichen"
$fehler = $false

try {
    $env:PGPASSWORD = (New-Object System.Net.NetworkCredential('', $geheim)).Password
    $env:PGSSLMODE = 'require'
    $env:PGCONNECT_TIMEOUT = '20'

    $host_ok = $null
    foreach ($teil in $teile) {
        $datei = Join-Path $Ordner "${stempel}_$($teil.Name).sql"
        Write-Host "Sichere $($teil.Name) ..." -ForegroundColor Cyan

        # Bei einem Umzug des Projekts den Servernamen oben anpassen (Supabase: Connect, Session pooler).
        if ($host_ok) { $versuche = @($host_ok) } else { $versuche = $server }
        $ok = $false
        foreach ($s in $versuche) {
            $argumente = @("--host=$s", '--port=5432', "--username=$benutzer", '--dbname=postgres',
                           '--no-password', '--encoding=UTF8', "--file=$datei") + $teil.Argumente
            & $pgDump @argumente
            if ($LASTEXITCODE -eq 0) { $ok = $true; $host_ok = $s; break }
        }

        # Nur eine Datei mit Schlusszeile ist vollstaendig
        if ($ok) {
            $ende = (Get-Content -LiteralPath $datei -Tail 15) -join "`n"
            if ($ende -notmatch 'PostgreSQL database dump complete') { $ok = $false }
        }
        if (-not $ok) {
            Write-Host "FEHLER bei $($teil.Name). Diese Sicherung ist unvollstaendig." -ForegroundColor Red
            $fehler = $true
            break
        }
    }
}
finally {
    Remove-Item Env:PGPASSWORD, Env:PGSSLMODE, Env:PGCONNECT_TIMEOUT -ErrorAction SilentlyContinue
}

Write-Host ''
Get-ChildItem -Path $Ordner -Filter "${stempel}_*.sql" | Format-Table Name, Length, LastWriteTime -AutoSize | Out-Host

if ($fehler) {
    Write-Host 'Sicherung NICHT vollstaendig. Die Meldung von pg_dump steht weiter oben.' -ForegroundColor Red
    Write-Host 'Haeufige Ursachen: falsches Passwort oder pausiertes Supabase-Projekt.'
    exit 1
}
Write-Host "Fertig. Drei Dateien liegen in $Ordner" -ForegroundColor Green
