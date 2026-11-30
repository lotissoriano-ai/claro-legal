# M4-04 — scan repo questionnaire packs and lookup fixtures for missing ES labels.
$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $PSScriptRoot
$case = Join-Path (Split-Path -Parent $root) "clarolegal_backend\clarolegalCase"
Push-Location $case
python -m unittest tests.test_translation_gaps_pilot_pack -v
$code = $LASTEXITCODE
Pop-Location
if ($code -ne 0) { exit $code }
Write-Host "Pack translation gaps: OK" -ForegroundColor Green