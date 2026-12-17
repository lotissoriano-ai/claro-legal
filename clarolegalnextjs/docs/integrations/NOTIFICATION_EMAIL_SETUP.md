# Claro notifications — email (SES)

Transactional email for all features uses **notification-service** (`POST /api/v1/internal/send`). WhatsApp: [NOTIFICATION_WHATSAPP_SETUP.md](./NOTIFICATION_WHATSAPP_SETUP.md). ECS: [AWS_TERRAFORM_DEPLOY.md](./AWS_TERRAFORM_DEPLOY.md).

```text
Caller (case-api, access-api, worker, …)
  → POST /api/v1/internal/send + X-Claro-Internal-Secret
  → notification-service → HTML render → EMAIL_ENABLED=0 (log) or 1 (SES)
```

Registered templates today: see `notification-service/app/email/templates.py` (e.g. `questionnaire_reminder_incomplete`).

---

## 1. Minimum required to run

### 1.1 notification-service task (`clarolegal_app/.env` or Fargate task env)

| Variable | Required | Value / notes |
|----------|----------|----------------|
| `CLARO_INTERNAL_SECRET` | **Yes** | Non-empty. Matches callers. (`api_app.py`) |
| `EMAIL_ENABLED` | **Yes** | `0` = log only, `1` = call SES. Default in code: `0`. (`config.py`) |

For **log-only** (local default), no other email env vars are required. `APP_PUBLIC_URL` defaults to `http://localhost:3000` if unset.

### 1.2 Caller tasks (access-api, case-api, workers — `clarolegal_backend/.env` or Fargate)

| Variable | Required | Value / notes |
|----------|----------|----------------|
| `NOTIFICATION_SERVICE_URL` | **Yes** to send | Base URL without trailing slash. Local: `http://host.docker.internal:8004`. Fargate: internal service URL, port `8000`. (`questionnaire_reminder_worker.py`) |
| `CLARO_INTERNAL_SECRET` | **Yes** to send | Same string as notification-service. |

Alternate caller env name (same purpose): `NOTIFICATION_API_URL` if `NOTIFICATION_SERVICE_URL` is unset.

**`EMAIL_ENABLED` is not read by backend code.** Set it only on **notification-service**.

### 1.3 AWS SES — required only when `EMAIL_ENABLED=1`

Set on **notification-service** task only.

| Variable | Required when `EMAIL_ENABLED=1` | Read in |
|----------|----------------------------------|---------|
| `SES_FROM` | **Yes** (or `COMMERCE_LAUNCH_EMAIL_FROM`) | `config.py` |
| `AWS_REGION` or `AWS_DEFAULT_REGION` | **Yes** | `config.py` |
| AWS credentials | **Yes** for SES API | `ses.py` |

**Local Docker:** set `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY` (or `SES_AWS_ACCESS_KEY_ID` / `SES_AWS_SECRET_ACCESS_KEY`) on notification-service.

**ECS Fargate:** attach task IAM role with `ses:SendEmail`. boto3 uses the task role when access keys are not set.

If `EMAIL_ENABLED=1` but `SES_FROM` or region is missing, code returns status `queued` and does not send (`ses.py`).

### 1.4 AWS console (not env vars)

- SES verified identity for `SES_FROM`
- Production: SES account out of sandbox

---

## 2. All environment variables used in code (email)

| Variable | Source file | Default if unset | Purpose |
|----------|-------------|------------------|---------|
| `CLARO_INTERNAL_SECRET` | `api_app.py` | — | Header auth for `/internal/send` |
| `COMMERCE_INTERNAL_SECRET` | `api_app.py` | — | Used only if `CLARO_INTERNAL_SECRET` empty |
| `EMAIL_ENABLED` | `config.py` | `0` | `1` enables SES send |
| `SES_FROM` | `config.py` | empty | From address |
| `COMMERCE_LAUNCH_EMAIL_FROM` | `config.py` | — | Used if `SES_FROM` empty |
| `AWS_REGION` | `config.py` | empty | SES region |
| `AWS_DEFAULT_REGION` | `config.py` | — | Used if `AWS_REGION` empty |
| `SES_REPLY_TO` | `config.py` | — | Reply-To header |
| `SES_CONFIGURATION_SET` | `config.py` | — | SES configuration set |
| `APP_PUBLIC_URL` | `config.py` | `http://localhost:3000` | Link base in templates |
| `NEXT_PUBLIC_APP_URL` | `config.py` | — | Used if `APP_PUBLIC_URL` empty |
| `EMAIL_SUPPORT_URL` | `config.py` | `{APP_PUBLIC_URL}/{locale}/support/request` | Template link |
| `EMAIL_PRIVACY_URL` | `config.py` | `{APP_PUBLIC_URL}/{locale}/privacy` | Template link |
| `EMAIL_DEFAULT_LOCALE` | `config.py` | `en` | Builds default support/privacy paths |
| `EMAIL_LOGO_URL` | `config.py` | — | Optional logo in HTML |
| `EMAIL_TEMPLATE_DIR` | `config.py` | `app/templates/emails` in image | HTML files directory |
| `AWS_ACCESS_KEY_ID` | `ses.py` | — | boto3 when set |
| `AWS_SECRET_ACCESS_KEY` | `ses.py` | — | boto3 when set |
| `AWS_SESSION_TOKEN` | `ses.py` | — | boto3 when set |
| `SES_AWS_ACCESS_KEY_ID` | `ses.py` | — | Overrides `AWS_ACCESS_KEY_ID` for SES client |
| `SES_AWS_SECRET_ACCESS_KEY` | `ses.py` | — | Overrides `AWS_SECRET_ACCESS_KEY` for SES client |
| `PORT` | `main.py` | `8000` | HTTP port |

### Callers (backend) — email path only

| Variable | Source file | Required to call send API |
|----------|-------------|---------------------------|
| `NOTIFICATION_SERVICE_URL` | `questionnaire_reminder_worker.py` | Yes |
| `NOTIFICATION_API_URL` | same | Fallback URL name |
| `CLARO_INTERNAL_SECRET` | same | Yes |
| `COMMERCE_INTERNAL_SECRET` | same | Fallback secret name |
| `ACCESS_API_URL` | same | Yes for reminder worker (settings + contacts) |

---

## 3. Local Docker setup

```powershell
cd clarolegal_app
docker compose --env-file .env -f infrastructure/docker/compose.yaml up -d --build notification-service
```

| Step | Action |
|------|--------|
| 1 | `CLARO_INTERNAL_SECRET` in `clarolegal_app/.env` and `clarolegal_backend/.env` (same value) |
| 2 | `NOTIFICATION_SERVICE_URL=http://host.docker.internal:8004` in backend `.env` |
| 3 | `EMAIL_ENABLED=0` on `clarolegal_app/.env` for log-only tests |
| 4 | Start access-api + case-api as usual |

Health: `curl http://localhost:8004/health`

### Smoke — internal API

```powershell
curl.exe -s -X POST http://localhost:8004/api/v1/internal/send `
  -H "Content-Type: application/json" `
  -H "X-Claro-Internal-Secret: <CLARO_INTERNAL_SECRET>" `
  -d "{\"template_id\":\"questionnaire_reminder_incomplete\",\"to_email\":\"you@example.com\",\"locale\":\"en\",\"idempotency_key\":\"smoke-1\",\"merge\":{\"client_name\":\"Test\",\"matter_label\":\"Matter\",\"action_url_path\":\"/en/matters/00000000-0000-0000-0000-000000000001/questionnaire\"}}"
```

Expected: `"status":"logged"` when `EMAIL_ENABLED=0`.

---

## 4. AWS Fargate setup

| Component | Configuration |
|-----------|----------------|
| Image | `clarolegal_app/clarolegalnextjs/apps/notification-service/Dockerfile` → ECR |
| Service | ECS Fargate, private network |
| Health check | `GET /health` on port `8000` |
| notification-service env | Section 1.1 + 1.3 (`EMAIL_ENABLED=1`, `SES_FROM`, `AWS_REGION`, `CLARO_INTERNAL_SECRET`) |
| notification-service IAM | `ses:SendEmail` on verified identity |
| Caller tasks env | Section 1.2 |
| Secrets | Store `CLARO_INTERNAL_SECRET` in Secrets Manager; inject into access-api, case-api, notification-service, worker tasks |

Do not expose `POST /api/v1/internal/send` on a public load balancer.

### 4.1 Variables — do not set on production Fargate (notification-service)

| Variable | Reason |
|----------|--------|
| `AWS_ACCESS_KEY_ID` | Use ECS task IAM role for SES (`ses:SendEmail`) |
| `AWS_SECRET_ACCESS_KEY` | Same |
| `AWS_SESSION_TOKEN` | Same |
| `SES_AWS_ACCESS_KEY_ID` | Same |
| `SES_AWS_SECRET_ACCESS_KEY` | Same |

Set `EMAIL_ENABLED=1`, `SES_FROM`, `AWS_REGION`, and `CLARO_INTERNAL_SECRET` on the notification-service task. Do not set `EMAIL_ENABLED` on access-api or case-api (backend does not read it).

Scheduled email jobs: case-api image, command `python -m app.jobs.<job>`, EventBridge `RunTask`. Example: `app.jobs.questionnaire_reminder_worker`.

---

## 5. API contract

| Field | Value |
|-------|--------|
| Method / path | `POST /api/v1/internal/send` |
| Header | `X-Claro-Internal-Secret: <CLARO_INTERNAL_SECRET>` |
| JSON body | `template_id`, `to_email`, `locale`, `idempotency_key`, `merge` |

---

## 6. Add a new email template

| Step | Location |
|------|----------|
| HTML file | `notification-service/app/templates/emails/` |
| Register id + subjects | `app/email/templates.py` |
| Caller | `POST /internal/send` with new `template_id` |
| Merge fields | `docs/email-templates/README.md` |

---

## 7. Troubleshooting

| Symptom | Cause |
|---------|--------|
| HTTP `401` | `CLARO_INTERNAL_SECRET` mismatch |
| HTTP `422` | Invalid `template_id` or missing `merge` fields |
| `"status":"logged"` | `EMAIL_ENABLED=0` |
| `"status":"queued"` | `EMAIL_ENABLED=1` but `SES_FROM` or region missing |
| SES error in logs | Unverified identity, sandbox recipient, wrong region, IAM |
| Connection error from caller | Wrong `NOTIFICATION_SERVICE_URL` or network/SG |

---

## 8. Code paths

| Role | Path |
|------|------|
| HTTP | `notification-service/app/api_app.py` |
| Send | `app/email/send.py` |
| SES | `app/email/ses.py` |
| Config | `app/email/config.py` |
| Templates | `app/email/templates.py` |