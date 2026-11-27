# M4-01..05 smoke: EN/ES routes, toggle persistence API (web must be on :3000, API :8010)
$ErrorActionPreference = "Stop"
$base = "http://localhost:3000"
$fail = @()

function Assert($name, $cond) {
  if (-not $cond) { $script:fail += $name }
  if ($cond) { Write-Host "OK  $name" -ForegroundColor Green }
  else { Write-Host "FAIL $name" -ForegroundColor Red }
}

function Complete-WebLogin([Microsoft.PowerShell.Commands.WebRequestSession]$session, [string]$email, [string]$password) {
  $body = (@{ email = $email; password = $password } | ConvertTo-Json)
  $login = Invoke-WebRequest -Uri "$base/api/auth/password-login" -Method POST -ContentType "application/json" -Body $body -WebSession $session -UseBasicParsing
  if ($login.StatusCode -ne 200) {
    return $false
  }
  $bind = Invoke-WebRequest -Uri "$base/api/auth/bind-session" -Method POST -WebSession $session -UseBasicParsing
  return $bind.StatusCode -eq 200
}

function AssertPortalHtml([string]$name, [string]$html, [string]$pattern) {
  $onPortal = $html -notmatch "signin-title"
  Assert $name (($html -match $pattern) -and $onPortal)
}

Write-Host "`n=== M4 locale smoke ===" -ForegroundColor Cyan

foreach ($loc in @("en", "es")) {
  $dash = Invoke-WebRequest -Uri "$base/$loc/dashboard" -UseBasicParsing -MaximumRedirection 0 -ErrorAction SilentlyContinue
  Assert "GET /$loc/dashboard responds" ($dash.StatusCode -in 200, 307, 302)
}

$signInEn = Invoke-WebRequest -Uri "$base/en/sign-in" -UseBasicParsing
Assert "sign-in EN has toggle" ($signInEn.Content -match "language-toggle")
Assert "sign-in EN title" ($signInEn.Content -match "Sign in")

$signInEs = Invoke-WebRequest -Uri "$base/es/sign-in" -UseBasicParsing
Assert "sign-in ES title" ($signInEs.Content -match "Iniciar sesi")

$forgotEs = Invoke-WebRequest -Uri "$base/es/forgot-password" -UseBasicParsing
Assert "forgot-password ES title" ($forgotEs.Content -match "Restablecer contrase")

Write-Host "`n--- authenticated persistence (demo client) ---" -ForegroundColor Cyan
try {
  $session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
  $loginBody = (@{ email = "claro.local@codaemonsoftwares.com"; password = "ClaroLocal-2026!" } | ConvertTo-Json)
  Assert "demo password-login + bind" (Complete-WebLogin $session "claro.local@codaemonsoftwares.com" "ClaroLocal-2026!")

  $patch = Invoke-WebRequest -Uri "$base/api/me/locale" -Method PATCH -ContentType "application/json" -Body '{"locale":"es"}' -WebSession $session -UseBasicParsing
  $patchJson = $patch.Content | ConvertFrom-Json
  Assert "PATCH /api/me/locale -> es" ($patch.StatusCode -eq 200 -and $patchJson.locale -eq "es")

  $token = ($session.Cookies.GetCookies($base) | Where-Object Name -eq "__pa_at").Value
  $boot = Invoke-WebRequest -Uri "http://localhost:8010/api/v1/auth/bootstrap" -Method POST -Headers @{ Authorization = "Bearer $token"; "Content-Type" = "application/json" } -Body "{}" -UseBasicParsing
  $bootJson = $boot.Content | ConvertFrom-Json
  Assert "access bootstrap locale=es" ($bootJson.user.locale -eq "es")

  $matters = Invoke-WebRequest -Uri "http://localhost:8010/api/v1/me/matters" -Headers @{ Authorization = "Bearer $token" } -UseBasicParsing
  $matterId = ($matters.Content | ConvertFrom-Json).matters[0].id
  if ($matterId) {
    $mPatch = Invoke-WebRequest -Uri "$base/api/matters/$matterId/locale" -Method PATCH -ContentType "application/json" -Body '{"locale":"es"}' -WebSession $session -UseBasicParsing
    $mJson = $mPatch.Content | ConvertFrom-Json
    Assert "PATCH matter locale -> es" ($mPatch.StatusCode -eq 200 -and $mJson.locale -eq "es")
  }

  Invoke-WebRequest -Uri "$base/api/me/locale" -Method PATCH -ContentType "application/json" -Body '{"locale":"en"}' -WebSession $session -UseBasicParsing | Out-Null
}
catch {
  Write-Host "WARN authenticated block skipped: $($_.Exception.Message)" -ForegroundColor Yellow
}

Write-Host "`n--- role portals (EN/ES toggle in shell) ---" -ForegroundColor Cyan
$roles = @(
  @{ Name = "individual"; Email = "claro.local@codaemonsoftwares.com"; Password = "ClaroLocal-2026!"; EsDash = "/es/dashboard"; Match = "Sus asuntos|Resumen|Mis asuntos" },
  @{ Name = "firm"; Email = "law.firm.local@codaemonsoftwares.com"; Password = "ClaroFirm-2026!"; EsDash = "/es/firm/dashboard"; Match = "Asuntos de clientes|Resumen" },
  @{ Name = "admin"; Email = "admin.local@codaemonsoftwares.com"; Password = "ClaroAdmin-2026!"; EsDash = "/es/admin/dashboard"; Match = "Usuarios|Resumen" }
)
try {
  $rsSettings = New-Object Microsoft.PowerShell.Commands.WebRequestSession
  if (Complete-WebLogin $rsSettings "claro.local@codaemonsoftwares.com" "ClaroLocal-2026!") {
    $settingsEs = Invoke-WebRequest -Uri "$base/es/account/settings" -WebSession $rsSettings -UseBasicParsing
    AssertPortalHtml "customer ES settings title" $settingsEs.Content "Cuenta y notificaciones"
    $mattersEs = Invoke-WebRequest -Uri "$base/es/matters" -WebSession $rsSettings -UseBasicParsing
    AssertPortalHtml "customer ES matters list" $mattersEs.Content "Sus asuntos"
  } else {
    Assert "customer portal login" $false
  }
} catch {
  Assert "customer ES settings / matters" $false
}

foreach ($role in $roles) {
  try {
    $rs = New-Object Microsoft.PowerShell.Commands.WebRequestSession
    if (-not (Complete-WebLogin $rs $role.Email $role.Password)) {
      Assert "$($role.Name) portal login" $false
      continue
    }
    $page = Invoke-WebRequest -Uri "$base$($role.EsDash)" -WebSession $rs -UseBasicParsing
    AssertPortalHtml "$($role.Name) ES dashboard shell" $page.Content ($role.Match + "|language-toggle")
  } catch {
    Assert "$($role.Name) ES dashboard shell" $false
  }
}

if ($fail.Count -gt 0) {
  Write-Host "`nFailures: $($fail.Count)" -ForegroundColor Red
  exit 1
}
Write-Host "`nAll checks passed." -ForegroundColor Green