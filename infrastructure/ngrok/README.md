# ngrok — WhatsApp webhook (local dev)

Register this **Callback URL** in Meta (Tools → Configure webhooks):

```text
https://claro-dev.ngrok-free.app/api/v1/webhooks/whatsapp
```

Meta can save the URL anytime. **Verify and save** only succeeds while the tunnel is running and notification-service listens on port **8004**.

## Prerequisites

1. [ngrok](https://ngrok.com/) installed and `ngrok config add-authtoken <token>`.
2. **Claim** your static domain in [ngrok Domains](https://dashboard.ngrok.com/domains) (free plan: one `*.ngrok-free.app`; name must be on **your** account or ngrok returns `ERR_NGROK_313`). Team default hostname is `claro-dev.ngrok-free.app` only if you claimed that exact name.
3. `docker compose` (or local run) exposes **notification-service** on host **8004**.
4. `clarolegal_app/.env`: `WHATSAPP_WEBHOOK_VERIFY_TOKEN` (same string as Meta **Verify token**).
5. `ACCESS_API_URL` + `CLARO_INTERNAL_SECRET` on notification-service for opt-in / STOP.

## Start tunnel

PowerShell (from repo):

```powershell
.\clarolegal_app\infrastructure\ngrok\start-whatsapp-webhook.ps1
```

Or manually:

```powershell
ngrok http --url=https://<your-domain>.ngrok-free.app 8004
```

Then in Meta → **Configure webhooks** → paste the URL above → **Verify and save** → subscribe **`messages`**.

## Quick check

```powershell
curl "https://claro-dev.ngrok-free.app/health"
```

If notification-service has no `/health`, use smoke or check container logs after Meta verify GET.