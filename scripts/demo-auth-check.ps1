# Pre-demo auth smoke — run with web on :3000 and backend on :8010/:8011
$ErrorActionPreference = "Stop"
$base = "http://localhost:3000"
$fail = @()

function Assert($name, $cond) {
  if (-not $cond) { $script:fail += $name }
  if ($cond) { Write-Host "OK  $name" -ForegroundColor Green }
  else { Write-Host "FAIL $name" -ForegroundColor Red }
}

Write-Host "`n=== Claro demo auth check ===" -ForegroundColor Cyan

foreach ($path in @("/api/health", "/en/sign-in", "/en/forgot-password")) {
  $code = (Invoke-WebRequest -Uri "$base$path" -UseBasicParsing).StatusCode
  Assert "GET $path -> $code" ($code -eq 200)
}

$users = @(
  @{ Email = "claro.local@codaemonsoftwares.com"; Password = "ClaroLocal-2026!"; Dash = "/en/dashboard"; Role = "client" },
  @{ Email = "law.firm.local@codaemonsoftwares.com"; Password = "ClaroFirm-2026!"; Dash = "/en/firm/dashboard"; Role = "firm" },
  @{ Email = "admin.local@codaemonsoftwares.com"; Password = "ClaroAdmin-2026!"; Dash = "/en/admin/dashboard"; Role = "admin" }
)

foreach ($u in $users) {
  $session = New-Object Microsoft.PowerShell.Commands.WebRequestSession
  $body = (@{ email = $u.Email; password = $u.Password } | ConvertTo-Json)
  $login = Invoke-WebRequest -Uri "$base/api/auth/password-login" -Method POST -ContentType "application/json" -Body $body -WebSession $session -UseBasicParsing
  Assert "$($u.Role) password-login" ($login.StatusCode -eq 200 -and ($login.Content -match "Finished"))

  $ui = Invoke-WebRequest -Uri "$base/api/auth/userinfo" -WebSession $session -UseBasicParsing
  $uiJson = $ui.Content | ConvertFrom-Json
  Assert "$($u.Role) userinfo 200" ($ui.StatusCode -eq 200)
  Assert "$($u.Role) userinfo has user_id" (($uiJson.user_id -or $uiJson.userId))

  $token = ($session.Cookies.GetCookies($base) | Where-Object Name -eq "__pa_at").Value
  $boot = Invoke-WebRequest -Uri "http://localhost:8010/api/v1/auth/bootstrap" -Method POST -Headers @{ Authorization = "Bearer $token"; "Content-Type" = "application/json" } -Body "{}" -UseBasicParsing
  Assert "$($u.Role) access bootstrap" ($boot.StatusCode -eq 200)

  $page = Invoke-WebRequest -Uri "$base$($u.Dash)" -WebSession $session -UseBasicParsing
  Assert "$($u.Role) dashboard $($u.Dash)" ($page.StatusCode -eq 200 -and $page.Content -notmatch "Internal Server Error")
}

$fp = (@{ email = "claro.local@codaemonsoftwares.com" } | ConvertTo-Json)
$forgot = Invoke-WebRequest -Uri "$base/api/auth/forgot-password" -Method POST -ContentType "application/json" -Body $fp -UseBasicParsing
Assert "forgot-password API" ($forgot.StatusCode -eq 200)

if ($fail.Count -gt 0) {
  Write-Host "`nFAILED: $($fail -join '; ')" -ForegroundColor Red
  exit 1
}
Write-Host "`nAll demo auth checks passed." -ForegroundColor Green
exit 0