# Einmalig: setzt Marken fuer die Versionen, die es vor Einfuehrung der Freigaben gab.
# Aufruf:  .\skripte\marken-nachtragen.ps1

$ErrorActionPreference = 'Stop'

$wurzel = git rev-parse --show-toplevel 2>$null
if (-not $wurzel) { Write-Host "Das ist kein Git-Projektordner." -ForegroundColor Red; exit 1 }
Set-Location $wurzel

git fetch origin --tags --quiet

# Version, Commit, Beschreibung
$alte = @(
  @{ marke = 'v2.0.0'; commit = '3543a57'; text = 'Versionsanzeige aus package.json' },
  @{ marke = 'v2.1.0'; commit = 'd7e3f31'; text = 'Automatische Abmeldung und Handy-Ansicht' },
  @{ marke = 'v2.2.0'; commit = '1b12bfa'; text = 'Release Notes' },
  @{ marke = 'v2.2.1'; commit = 'd9245d0'; text = 'Passwort zuruecksetzen' },
  @{ marke = 'v2.2.2'; commit = 'a3ddfab'; text = 'Eigenes Passwort aendern' },
  @{ marke = 'v2.2.3'; commit = '59dd1ab'; text = 'Passwortregel 10 Zeichen und Sonderzeichen' },
  @{ marke = 'v2.2.4'; commit = '136673c'; text = 'Zwangswechsel fragt aktuelles Passwort ab' }
)

foreach ($e in $alte) {
  if (git tag --list $e.marke) {
    Write-Host "$($e.marke) gibt es schon, uebersprungen."
    continue
  }
  git rev-parse --verify --quiet "$($e.commit)^{commit}" > $null
  if ($LASTEXITCODE -ne 0) {
    Write-Host "Commit $($e.commit) nicht gefunden, $($e.marke) uebersprungen." -ForegroundColor Yellow
    continue
  }
  git tag -a $e.marke $e.commit -m $e.text
  Write-Host "$($e.marke) gesetzt auf $($e.commit)" -ForegroundColor Green
}

git push origin --tags
Write-Host ""
Write-Host "Fertig. Alle Freigaben:" -ForegroundColor Green
git tag --list "v*" --sort=-v:refname
