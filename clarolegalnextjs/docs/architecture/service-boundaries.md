# Service boundaries

**Active vs placeholder containers:** [RUNTIME_STACK_STATUS.md](./RUNTIME_STACK_STATUS.md). **Why two APIs:** [TWO_API_SERVICES.md](./TWO_API_SERVICES.md).

Next.js is the UI and a thin BFF. Domain work from the original `apps/web/src/modules` tree and `apps/web/src/api/v1/webhooks` tree lives in the service that already owns that data.

The four containers named entitlement-service, case-service, document-service, and notification-service are still placeholders. Each one only serves `/health` and reports `implemented: false`. A healthy placeholder is not a working business service. The running FastAPI services are the access API (`clarolegalApi`, host port 8010) and the case API (`clarolegalCase`, host port 8011). The case API keeps its tables in the `case_management` schema and asks the access API to confirm the caller's token. It does not read account tables itself. See [decision 0001](decisions/0001-case-api-service.md) for ownership, case references and the connection budget.

| Concern | Service | Where |
|---------|---------|--------|
| WooCommerce webhook, HMAC, order re-fetch | **Access API** (`clarolegalApi`) today; entitlement-service in roadmap | `clarolegalApi/app/webhooks/woocommerce` |
| Entitlement upsert, refund revoke, launch token | entitlement-service | `app/entitlements`, `app/refunds`, `app/launch_tokens` |
| PropelAuth Admin API create / invite | entitlement-service | `app/authentication/propelauth` |
| Law-firm discounted purchase | entitlement-service | `app/law_firms/discounted_purchase` |
| Session cookie and route permissions | web | `src/lib/auth` |
| Launch handoff | web | `src/app/[locale]/(public)/auth/launch` calls entitlement-service |
| Matters (metadata), permissions, admin case list | **Access API** | `clarolegalApi/app/access.py`, admin matter routes |
| Questionnaire answers, branching, progress, autosave, resume | **Case API** (`clarolegalCase`) today; case-service in roadmap | `clarolegalCase/app/questionnaire/` |
| Normalized `case_data` | case-service | `app/case_data` |
| Firm registration, verification, approval, matter access | case-service | `app/law_firms` |
| Callback requests | case-service | `app/callbacks` |
| Admin analytics | case-service | `app/analytics` |
| Reminder eligibility | case-service | `app/jobs/reminder_eligibility` |
| Form selection and PDF field maps | document-service | `app/form_mapping`, `app/court_forms` |
| AcroForm, overlays, overflow, flatten, hash | document-service | `app/form_processing` |
| Package generation worker | document-service | `app/jobs/document_generation` |
| E-sign session and vendor webhooks | document-service | `app/signatures`, `app/api/webhooks/esign` |
| Presigned downloads | document-service | `app/documents/downloads` |
| SES and WhatsApp send | notification-service | `app/email`, `app/whatsapp` |
| Opt-in consent and delivery status | notification-service | `app/consent`, `app/delivery_status` |
| WhatsApp status webhooks | notification-service | `app/api/webhooks/whatsapp` |
| Reminder delivery | notification-service | `app/jobs/incomplete_questionnaire_reminder` |

UI routes stay in `apps/web/src/app/[locale]`. The BFF under `apps/web/src/app/api/bff` proxies to these services and does not reimplement them.

Identity lives in PropelAuth. `database/entitlement` stores the Woo order to PropelAuth user link. `database/case` stores matter and answer data. `database/document` stores generation and signing status. `database/notify` stores consent and delivery logs.
