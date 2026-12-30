# notification-service

FastAPI service for outbound **email** (SES) and **WhatsApp** (Meta). Callers pass `template_id`, locale, and merge fields; this service does not schedule jobs or read questionnaire answers for routing.

| Channel | Documentation (local + AWS Fargate) |
|---------|-------------------------------------|
| **Email** | [docs/NOTIFICATION_EMAIL_SETUP.md](../../../../../docs/NOTIFICATION_EMAIL_SETUP.md) |
| **WhatsApp** | [docs/NOTIFICATION_WHATSAPP_SETUP.md](../../../../../docs/NOTIFICATION_WHATSAPP_SETUP.md) |

**Internal APIs:** `POST /api/v1/internal/send`, `POST /api/v1/internal/send-whatsapp` (header `X-Claro-Internal-Secret`).  
**Webhooks:** `GET/POST /api/v1/webhooks/whatsapp` (optional).

Legacy paths `docs/SES_SETUP_LOCAL_AND_AWS.md` and `docs/WHATSAPP_LOCAL_NGROK.md` redirect to the docs above.