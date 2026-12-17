# Claro notifications — WhatsApp (Meta)

All WhatsApp template sends use **notification-service** (`POST /api/v1/internal/send-whatsapp`). Email: [NOTIFICATION_EMAIL_SETUP.md](./NOTIFICATION_EMAIL_SETUP.md). ECS: [AWS_TERRAFORM_DEPLOY.md](./AWS_TERRAFORM_DEPLOY.md).

`WHATSAPP_ACCESS_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID` are read only in **notification-service** (`app/whatsapp/config.py`, `app/whatsapp/meta.py`). Backend does not read the Meta token.

```text
Caller → POST /api/v1/internal/send-whatsapp + X-Claro-Internal-Secret
  → notification-service → WHATSAPP_ENABLED=0 (log) or 1 (Meta Graph API)
```

API `template_id` values in code: `questionnaire_reminder_incomplete`, `hello_world` (`app/whatsapp/send.py`).

---

## 1. Minimum required to run

### 1.1 notification-service task (`clarolegal_app/.env` or Fargate task env)

| Variable | Required | Value / notes |
|----------|----------|----------------|
| `CLARO_INTERNAL_SECRET` | **Yes** | Non-empty. (`api_app.py`) |
| `WHATSAPP_ENABLED` | **Yes** | `0` = log only, `1` = call Meta. Default: `0`. (`config.py`) |

For **log-only**, no WhatsApp Meta variables are required.

### 1.2 Meta API — required when `WHATSAPP_ENABLED=1`

Set on **notification-service** task only.

| Variable | Required when `WHATSAPP_ENABLED=1` | Read in |
|----------|-------------------------------------|---------|
| `WHATSAPP_ACCESS_TOKEN` | **Yes** | `config.py` → `meta.py` Bearer header |
| `WHATSAPP_PHONE_NUMBER_ID` | **Yes** | `config.py` → Graph URL path |

If either is empty, send returns error `credentials` (`meta.py`).

### 1.3 Caller tasks (case-api, workers — `clarolegal_backend/.env` or Fargate)

| Variable | Required | Value / notes |
|----------|----------|----------------|
| `NOTIFICATION_SERVICE_URL` | **Yes** to send WhatsApp | Local: `http://host.docker.internal:8004`. Fargate: internal URL, port `8000`. |
| `CLARO_INTERNAL_SECRET` | **Yes** to send | Same as notification-service. |

Reminder worker also uses `ACCESS_API_URL` when loading contacts/settings.

**WhatsApp send from worker** needs a destination phone:

| Variable | Where | When required |
|----------|--------|----------------|
| `WHATSAPP_REMINDER_TEST_PHONE` | backend `.env` | Local testing when contact has no `whatsapp_phone` (`questionnaire_reminder_worker.py`) |
| `whatsapp_phone` on contact | access API response | Production path when test phone env is not set |

### 1.4 Meta Business (outside application env)

- Message template created in WhatsApp Manager (name must match `WHATSAPP_TEMPLATE_QUESTIONNAIRE_REMINDER` for questionnaire reminders)
- Template status **Approved** for each language sent
- Phone number linked to the app; token must have access to `WHATSAPP_PHONE_NUMBER_ID`

---

## 2. All environment variables used in code (WhatsApp)

### notification-service

| Variable | Source file | Default if unset | Purpose |
|----------|-------------|------------------|---------|
| `CLARO_INTERNAL_SECRET` | `api_app.py` | — | Auth header |
| `COMMERCE_INTERNAL_SECRET` | `api_app.py` | — | Fallback if `CLARO_INTERNAL_SECRET` empty |
| `WHATSAPP_ENABLED` | `config.py` | `0` | `1` calls Meta |
| `WHATSAPP_ACCESS_TOKEN` | `config.py` | empty | Meta Bearer token |
| `WHATSAPP_PHONE_NUMBER_ID` | `config.py` | empty | Graph API phone id |
| `WHATSAPP_GRAPH_VERSION` | `config.py` | `v21.0` | Graph API version |
| `WHATSAPP_TEMPLATE_QUESTIONNAIRE_REMINDER` | `config.py` | `questionnaire_incomplete_reminder` | Meta template name for API id `questionnaire_reminder_incomplete` |
| `WHATSAPP_DEV_OVERRIDE_TO` | `config.py` | — | If set, all sends use this destination (digits) |
| `WHATSAPP_DEV_REMINDER_META_TEMPLATE` | `send.py` | — | Optional substitute Meta template name; `hello_world` is **ignored** unless `WHATSAPP_ALLOW_HELLO_WORLD_REMINDER_DEV=1` |
| `WHATSAPP_ALLOW_HELLO_WORLD_REMINDER_DEV` | `send.py` | `0` | Must be `1` to allow reminders to use Meta `hello_world` via dev override |
| `WHATSAPP_TEMPLATE_LANG_EN` | `send.py` | `en` | Meta language code for English reminder template |
| `WHATSAPP_TEMPLATE_LANG_ES` | `send.py` | `es` | Meta language code for Spanish reminder template |
| `WHATSAPP_WEBHOOK_VERIFY_TOKEN` | `webhooks.py` | empty | Meta webhook GET verify; required only for webhook setup |
| `PORT` | `main.py` | `8000` | HTTP port |

### Callers (backend)

| Variable | Source file | Purpose |
|----------|-------------|---------|
| `NOTIFICATION_SERVICE_URL` | `questionnaire_reminder_worker.py` | Base URL for `/internal/send-whatsapp` |
| `NOTIFICATION_API_URL` | same | Alternate name |
| `CLARO_INTERNAL_SECRET` | same | Request header value |
| `COMMERCE_INTERNAL_SECRET` | same | Alternate secret name |
| `WHATSAPP_REMINDER_TEST_PHONE` | same | Worker `to_phone` when contact has no phone |
| `ACCESS_API_URL` | same | Worker internal access calls |

---

## 3. Local vs production values

| Variable | Local development | Production Fargate task |
|----------|-------------------|-------------------------|
| `WHATSAPP_ACCESS_TOKEN` | Token from Meta Developer → Test number → Generate | Long-lived token from Meta Business (System user); store in Secrets Manager |
| `WHATSAPP_PHONE_NUMBER_ID` | Test number ID from same Meta screen | Production number ID from WhatsApp Manager |
| `WHATSAPP_DEV_OVERRIDE_TO` | Set to developer handset (digits) | Do not define |
| `WHATSAPP_DEV_REMINDER_META_TEMPLATE` | Do not define (approved template: `questionnaire_incomplete_reminder`) | Do not define |
| `WHATSAPP_ALLOW_HELLO_WORLD_REMINDER_DEV` | Only if you deliberately need hello_world for reminders | Do not define |
| `WHATSAPP_REMINDER_TEST_PHONE` | Set on backend for worker tests | Do not define on worker task |
| `WHATSAPP_WEBHOOK_VERIFY_TOKEN` | Set if testing webhooks via ngrok | Set; must match Meta webhook configuration |

---

## 4. Local Docker setup

```powershell
cd clarolegal_app
docker compose --env-file .env -f infrastructure/docker/compose.yaml up -d --build notification-service
```

| File | Variables |
|------|-----------|
| `clarolegal_app/.env` | `CLARO_INTERNAL_SECRET`, `WHATSAPP_ENABLED`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_PHONE_NUMBER_ID`, optional `WHATSAPP_DEV_OVERRIDE_TO`, optional `WHATSAPP_DEV_REMINDER_META_TEMPLATE` |
| `clarolegal_backend/.env` | `CLARO_INTERNAL_SECRET`, `NOTIFICATION_SERVICE_URL`, optional `WHATSAPP_REMINDER_TEST_PHONE` |

After changing token, phone ID, or **notification-service code** (language `en` / `es` is baked into the image):

```powershell
docker compose --env-file .env -f infrastructure/docker/compose.yaml up -d --build --force-recreate notification-service
```

**Meta approved reminder template:** name `questionnaire_incomplete_reminder`, languages `en` and `es` (not `en_US`). Set `WHATSAPP_TEMPLATE_QUESTIONNAIRE_REMINDER=questionnaire_incomplete_reminder` and do **not** set dev hello_world overrides.

Restart command runs from **`clarolegal_app`** (service name `notification-service`).

### Smoke tests

```powershell
docker exec clarolegal-app-notification-service-1 python -m app.whatsapp.smoke_test
docker exec clarolegal-app-notification-service-1 python -m app.whatsapp.smoke_test --send hello_world
```

### Webhooks (delivery events; not required for outbound send)

| Step | Value |
|------|--------|
| Tunnel | `ngrok http 8004` |
| Meta callback URL | `https://<host>/api/v1/webhooks/whatsapp` |
| Verify token env | `WHATSAPP_WEBHOOK_VERIFY_TOKEN` |

### Idempotency

notification-service stores `idempotency_key` in process memory. Restart the container to send again with the same key.

---

## 5. AWS Fargate setup

| Component | Configuration |
|-----------|----------------|
| Service | Same **notification-service** task as email |
| Env | Section 1.1 + 1.2 with `WHATSAPP_ENABLED=1` |
| Secrets Manager | `WHATSAPP_ACCESS_TOKEN`, `CLARO_INTERNAL_SECRET` |
| Caller tasks | Section 1.3 (`NOTIFICATION_SERVICE_URL`, `CLARO_INTERNAL_SECRET`) |
| Network | Internal-only for `POST /internal/send-whatsapp` |
| Webhooks | HTTPS route to `/api/v1/webhooks/whatsapp` if Meta webhooks enabled |

### 5.1 Variables — do not set on production Fargate tasks

These are for **local development only**. Do not add them to production ECS task definitions or Secrets Manager.

| Variable | Task | Reason |
|----------|------|--------|
| `WHATSAPP_DEV_OVERRIDE_TO` | notification-service | Forces every send to one handset |
| `WHATSAPP_DEV_REMINDER_META_TEMPLATE` | notification-service | Sends Meta `hello_world` instead of production template |
| `WHATSAPP_REMINDER_TEST_PHONE` | case-api / worker | Forces worker `to_phone`; use contact `whatsapp_phone` in production |

Production notification-service uses production `WHATSAPP_ACCESS_TOKEN` and `WHATSAPP_PHONE_NUMBER_ID` (not Meta Test-number temporary token or test phone ID).

---

## 6. API contract

| Field | Value |
|-------|--------|
| Method / path | `POST /api/v1/internal/send-whatsapp` |
| Header | `X-Claro-Internal-Secret: <CLARO_INTERNAL_SECRET>` |
| JSON body | `template_id`, `to_phone` (digits), `locale`, `idempotency_key`, `merge` |

Locale `en` sends Meta language `en` (override with `WHATSAPP_TEMPLATE_LANG_EN`). Locale `es` sends `es` (`send.py`). The dev `hello_world` template still uses `en_US`.

---

## 7. Add a new WhatsApp template

| Step | Action |
|------|--------|
| 1 | Create template in WhatsApp Manager |
| 2 | Add `template_id` to `META_TEMPLATE_IDS` in `app/whatsapp/send.py` |
| 3 | Map Meta template name, language codes, body parameters in `send.py` |
| 4 | Caller uses `POST /internal/send-whatsapp` |

---

## 8. Troubleshooting

| Symptom | Cause |
|---------|--------|
| Graph error `100` | `WHATSAPP_PHONE_NUMBER_ID` wrong or token not authorized for that ID |
| Graph error `132001` | Meta template name or language not found / not Approved |
| HTTP `401` | `CLARO_INTERNAL_SECRET` mismatch |
| HTTP `422` | Invalid request or Meta rejected payload |
| `status":"duplicate"` | Same `idempotency_key` in same container process |
| Worker `wa_status=skipped` | Empty phone and no `WHATSAPP_REMINDER_TEST_PHONE`; or missing URL/secret |
| Meta UI sends but Claro does not | Different token than `WHATSAPP_ACCESS_TOKEN` on notification-service task |

---

## 9. Code paths

| Role | Path |
|------|------|
| HTTP | `notification-service/app/api_app.py` |
| Send | `app/whatsapp/send.py` |
| Config | `app/whatsapp/config.py` |
| Meta HTTP | `app/whatsapp/meta.py` |
| Webhooks | `app/whatsapp/webhooks.py` |
| Smoke CLI | `app/whatsapp/smoke_test.py` |