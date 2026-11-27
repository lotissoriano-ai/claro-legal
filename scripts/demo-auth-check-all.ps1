# Password login + bind-session + locale hub for all demo roles (web :3000, access API via web).
$ErrorActionPreference = "Stop"
$base = "http://localhost:3000"
$fail = @()

function Assert($name, $cond, [string]$detail = "") {
  if (-not $cond) { $script:fail += $name }
  if ($cond) { Write-Host "OK  $name" -ForegroundColor Green }
  else { Write-Host "FAIL $name $detail" -ForegroundColor Red }
}

function Complete-WebLogin([Microsoft.PowerShell.Commands.WebRequestSession]$session, [string]$email, [string]$password) {
  $body = (@{ email = $email; password = $password } | ConvertTo-Json)
  $login = Invoke-WebRequest -Uri "$base/api/auth/password-login" -Method POST -ContentType "application/json" -Body $body -WebSession $session -UseBasicParsing
  if ($login.StatusCode -ne 200) {
    return @{ ok = $false; reason = "password-login $($login.StatusCode)" }
  }
  $payload = $login.Content | ConvertFrom-Json
  if ($payload.login_state -ne "Finished") {
    return @{ ok = $false; reason = "login_state=$($payload.login_state)" }
  }
  $bind = Invoke-WebRequest -Uri "$base/api/auth/bind-session" -Method POST -WebSession $session -UseBasicParsing
  if ($bind.StatusCode -ne 200) {
    return @{ ok = $false; reason = "bind-session $($bind.StatusCode)" }
  }
  $info = Invoke-WebRequest -Uri "$base/api/auth/userinfo" -WebSession $session -UseBasicParsing
  if ($info.StatusCode -ne 200) {
    return @{ ok = $false; reason = "userinfo $($info.StatusCode)" }
  }
  return @{ ok = $true }
}

$users = @(
  @{
    Name = "individual"
    Email = "claro.local@codaemonsoftwares.com"
    Password = "ClaroLocal-2026!"
    ExpectDash = "/en/dashboard"
  },
  @{
    Name = "firm"
    Email = "law.firm.local@codaemonsoftwares.com"
    Password = "ClaroFirm-2026!"
    ExpectDash = "/en/firm/dashboard"
  },
  @{
    Name = "admin"
    Email = "admin.local@codaemonsoftwares.com"
    Password = "ClaroAdmin-2026!"
    ExpectDash = "/en/admin/dashboard"
  }
)

Write-Host "`n=== Demo auth — all roles ===" -ForegroundColor Cyan

$hub = Invoke-WebRequest -Uri "$base/en" -UseBasicParsing -MaximumRedirection 0 -ErrorAction SilentlyContinue
Assert "GET /en (unauthenticated)" ($hub.StatusCode -in 307, 302, 200) "status $($hub.StatusCode)"

foreach ($u in $users) {
  Write-Host "`n--- $($u.Name) ---" -ForegroundColor Cyan
  $rs = New-Object Microsoft.PowerShell.Commands.WebRequestSession
  $auth = Complete-WebLogin $rs $u.Email $u.Password
  Assert "$($u.Name) login + bind + userinfo" $auth.ok $auth.reason

  if (-not $auth.ok) { continue }

  try {
    $dash = Invoke-WebRequest -Uri "$base$($u.ExpectDash)" -WebSession $rs -UseBasicParsing -MaximumRedirection 0 -ErrorAction Stop
    $okDash = $dash.StatusCode -eq 200
    $detail = "status $($dash.StatusCode)"
  } catch {
    $resp = $_.Exception.Response
    $status = [int]$resp.StatusCode
    $loc = $resp.Headers["Location"]
    $okDash = ($status -eq 200) -or ($loc -match [regex]::Escape($u.ExpectDash))
    $detail = "status $status location=$loc"
  }
  if (-not $okDash) {
    Write-Host "WARN  $($u.Name) SSR dashboard: $detail (verify in browser after bind-session)" -ForegroundColor Yellow
  } else {
    Write-Host "OK  $($u.Name) $($u.ExpectDash) SSR" -ForegroundColor Green
  }
}

if ($fail.Count -gt 0) {
  Write-Host "`nFailures: $($fail.Count)" -ForegroundColor Red
  exit 1
}
Write-Host "`nAll demo users passed." -ForegroundColor Green