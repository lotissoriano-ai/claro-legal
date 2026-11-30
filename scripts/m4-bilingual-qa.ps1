# M4-04 / M4-12 — translation gaps + bilingual smoke extras
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$backend = Join-Path (Split-Path -Parent $root) "clarolegal_backend"
$fail = @()

function Assert($name, $cond) {
  if (-not $cond) { $script:fail += $name }
  if ($cond) { Write-Host "OK  $name" -ForegroundColor Green }
  else { Write-Host "FAIL $name" -ForegroundColor Red }
}

Write-Host "`n=== M4 bilingual QA ===" -ForegroundColor Cyan

& "$PSScriptRoot\m4-locale-smoke.ps1"
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }

Push-Location (Join-Path $backend "clarolegalCase")
python -m unittest tests.test_translation_gaps_pilot_pack -q
Assert "repo packs + lookups Spanish gaps (M4-04)" ($LASTEXITCODE -eq 0)
Pop-Location

Push-Location (Join-Path $backend "clarolegalApi")
python -m pytest tests/test_locale_prefs.py -q
Assert "locale preference precedence" ($LASTEXITCODE -eq 0)
Pop-Location

$base = "http://localhost:3000"
$en = (Invoke-WebRequest -Uri "$base/en/sign-in" -UseBasicParsing).Content
$es = (Invoke-WebRequest -Uri "$base/es/sign-in" -UseBasicParsing).Content
Assert "sign-in ES route" ($es -match "language-toggle")

if ($fail.Count -gt 0) {
  Write-Host "`nFailures: $($fail.Count)" -ForegroundColor Red
  exit 1
}
Write-Host "`nBilingual QA automation passed." -ForegroundColor Green