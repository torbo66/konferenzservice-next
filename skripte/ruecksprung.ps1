# Ruecksprung: stellt den Code einer frueheren Freigabe wieder her.
# Aufruf:  .\skripte\ruecksprung.ps1 v2.2.3
#
# Es wird nichts ueberschrieben und nichts erzwungen. Das Skript baut einen
# neuen Commit auf main, dessen Inhalt genau der alten Version entspricht.
# Die Geschichte bleibt vollstaendig, der Ruecksprung laesst sich selbst
# wieder rueckgaengig machen.

param(
  [Parameter(Mandatory = $true)]
  [string]$Marke
)

$ErrorActionPreference = 'Stop'

function Abbruch($text) {
  Write-Host $text -ForegroundColor Red
  exit 1
}

$wurzel = git rev-parse --show-toplevel 2>$null
if (-not $wurzel) { Abbruch "Das ist kein Git-Projektordner." }
Set-Location $wurzel

if (git status --porcelain) { Abbruch "Es gibt ungespeicherte Aenderungen. Erst committen oder verwerfen." }

git fetch origin --tags --quiet

if (-not (git tag --list $Marke)) {
  Write-Host "Die Marke '$Marke' gibt es nicht. Vorhandene Freigaben:" -ForegroundColor Yellow
  git tag --list "v*" --sort=-v:refname
  exit 1
}

git checkout main --quiet
git pull --quiet

Write-Host "Das wird zurueckgesetzt:" -ForegroundColor Yellow
git diff --stat HEAD $Marke
$antwort = Read-Host "Inhalt von main auf $Marke zuruecksetzen? (j/n)"
if ($antwort -ne 'j') { Abbruch "Abgebrochen, nichts geaendert." }

# Arbeitsstand auf den alten Inhalt bringen, Verlauf unangetastet lassen
git restore --source=$Marke --worktree --staged -- .

if (-not (git status --porcelain)) {
  Write-Host "main entspricht bereits $Marke, nichts zu tun." -ForegroundColor Green
  exit 0
}

git commit -q -m "Ruecksprung auf $Marke"
git push

Write-Host ""
Write-Host "main entspricht jetzt $Marke. Hostinger baut neu." -ForegroundColor Green
Write-Host "Achtung: Die Versionsnummer in der App zeigt wieder die alte Version."
Write-Host "Datenbankaenderungen werden dadurch NICHT zurueckgenommen."
