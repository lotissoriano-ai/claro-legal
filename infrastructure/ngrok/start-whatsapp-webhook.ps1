# Forwards your ngrok static domain to local notification-service (host port 8004).
# Usage: .\start-whatsapp-webhook.ps1
#        .\start-whatsapp-webhook.ps1 -Domain "your-name.ngrok-free.app"
param([string]$Domain = $env:NGROK_STATIC_DOMAIN)
if (-not $Domain) { $Domain = "claro-dev.ngrok-free.app" }
$ErrorActionPreference = "Stop"
$port = 8004
Write-Host "Meta callback URL: https://${Domain}/api/v1/webhooks/whatsapp"
Write-Host "Claim this domain at https://dashboard.ngrok.com/domains (free: one static *.ngrok-free.app)."
Write-Host "Tunneling https://${Domain} -> http://127.0.0.1:${port}"
Write-Host "Ensure WHATSAPP_WEBHOOK_VERIFY_TOKEN matches Meta before Verify and save."
ngrok http --url="https://${Domain}" $port