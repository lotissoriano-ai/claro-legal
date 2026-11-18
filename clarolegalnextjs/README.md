# Claro Legal

Monorepo for the Claro Legal platform. Product behavior and trust boundaries are defined in [PLATFORM_ARCHITECTURE.md](./PLATFORM_ARCHITECTURE.md).

**What runs in dev today:** [docs/architecture/RUNTIME_STACK_STATUS.md](./docs/architecture/RUNTIME_STACK_STATUS.md) (active vs future). **Why two APIs:** [docs/architecture/TWO_API_SERVICES.md](./docs/architecture/TWO_API_SERVICES.md).

WordPress and WooCommerce stay on their own host. This repo holds the Next.js UI and four Python services. PropelAuth, the e-sign vendor, Amazon SES, and WhatsApp are external.

## What runs where

| App | Owns |
|-----|------|
| `apps/web` | Next.js UI, locale routing, session cookie, and a thin BFF that forwards the caller's JWT to the services |
| `apps/entitlement-service` | WooCommerce webhooks, order verification, entitlements, refunds, PropelAuth Admin API user creation, launch tokens, law-firm discounted purchase |
| `apps/case-service` | Matters, questionnaire rules, answers, progress, `case_data`, firm isolation, callbacks, admin analytics, reminder eligibility |
| `apps/document-service` | Form selection, PDF mapping and fill (PyMuPDF), packages, presigned downloads, e-sign webhooks |
| `apps/notification-service` | SES and WhatsApp delivery, consent storage, delivery status, reminder sending |

Workers run inside the service that owns the job. Document generation is a `document-service` worker. Email, WhatsApp, and reminder delivery are `notification-service` workers. WooCommerce webhook processing is an `entitlement-service` worker.

`apps/web` has no webhook routes and no domain module tree. It does not verify Woo HMAC, create PropelAuth users, evaluate questionnaire or form-selection rules, fill PDFs, or call SES or WhatsApp.

## Request path

1. WooCommerce posts the order webhook to **entitlement-service**, which verifies HMAC, confirms the order, upserts the entitlement, creates or invites the PropelAuth user, and asks **notification-service** for the access email.
2. The customer opens `/auth/launch`. The BFF consumes the single-use token with **entitlement-service** and establishes the PropelAuth session cookie.
3. The wizard reads and writes answers through the BFF to **case-service**. Branching, validation, autosave, and `case_data` normalization stay in that service.
4. Generate and signing calls go to **document-service**. It loads `case_data`, applies form-selection and field maps, fills PDFs on a worker, and stores outputs in S3.
5. The e-sign vendor calls **document-service**. When a package is ready, that service asks **notification-service** to send a generic login link.
6. **case-service** decides who is due an incomplete-questionnaire reminder. **notification-service** sends it, and only when the customer has opted in.

## Shared config and data

`configuration/` is the versioned source for questionnaire content, branching, validation, form selection, and PDF field maps. Case-service reads questionnaire and branching files. Document-service reads form-selection and mapping files. The Next.js app renders copy from `apps/web/src/i18n` and displays questions returned by case-service.

PostgreSQL is one RDS instance with a schema per service under `database/`. Each service migrates only its own schema.

`packages/api-contracts` and `packages/event-contracts` are the language-neutral contracts. `packages/shared-types` holds TypeScript generated for the BFF.

## Layout

```
apps/
  web/                         Next.js UI + BFF proxies
  entitlement-service/         FastAPI
  case-service/                FastAPI
  document-service/            FastAPI + PDF workers
  notification-service/        FastAPI + delivery workers
packages/                      OpenAPI, events, JSON Schema, generated TS
database/                      entitlement, case, document, notify
configuration/                 questionnaire, rules, forms, translations, releases
tests/                         cross-service contract, e2e, security, a11y, PDF regression
scripts/                       config import and release checks
infrastructure/                docker, deployment, monitoring, backups, scans
docs/
```

Service-local unit tests live in each Python app under `tests/`. Cross-service suites stay in the top-level `tests/` directory.
