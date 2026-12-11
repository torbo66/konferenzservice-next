# Freigabe: markiert den aktuellen Stand von main mit der Version aus der package.json.
# Aufruf im Projektordner:  .\skripte\freigabe.ps1
# Danach gibt es im Repo eine Marke wie v2.2.5, auf die man jederzeit zurueckspringen kann.

$ErrorActionPreference = 'Stop'

function Abbruch($text) {
  Write-Host $text -ForegroundColor Red
  exit 1
}

# Im Repo-Wurzelverzeichnis arbeiten, egal von wo das Skript gestartet wurde
$wurzel = git rev-parse --show-toplevel 2>$null
if (-not $wurzel) { Abbruch "Das ist kein Git-Projektordner." }
Set-Location $wurzel

if (git status --porcelain) { Abbruch "Es gibt ungespeicherte Aenderungen. Erst committen oder verwerfen." }

$zweig = git rev-parse --abbrev-ref HEAD
if ($zweig -ne 'main') { Abbruch "Du bist auf '$zweig'. Freigaben werden nur von main gemacht." }

git fetch origin --quiet
$lokal  = git rev-parse main
$remote = git rev-parse origin/main
if ($lokal -ne $remote) { Abbruch "main und GitHub sind nicht gleich. Erst 'git pull' und 'git push'." }

$version = (Get-Content package.json -Raw | ConvertFrom-Json).version
$marke   = "v$version"

if (git tag --list $marke) { Abbruch "Die Marke $marke gibt es schon. Version in package.json anheben." }

$titel = git log -1 --pretty=%s
git tag -a $marke -m $titel
git push origin $marke

Write-Host ""
Write-Host "Freigabe $marke gesetzt auf $(git rev-parse --short HEAD)" -ForegroundColor Green
Write-Host "Zurueckspringen geht mit:  .\skripte\ruecksprung.ps1 $marke"
