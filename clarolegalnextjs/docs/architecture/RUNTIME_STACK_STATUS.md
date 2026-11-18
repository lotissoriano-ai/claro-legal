# Runtime stack status — what is active vs future

Living document for **developers, QA, and DevOps**. Update it whenever compose changes, a placeholder becomes real, or logic moves between services.

**Related:** [TWO_API_SERVICES.md](./TWO_API_SERVICES.md) (why two APIs), [service-boundaries.md](./service-boundaries.md) (long-term map), [PLATFORM_ARCHITECTURE.md](../../PLATFORM_ARCHITECTURE.md) (full vision).

---

## How to maintain this file

1. **When something ships** (new routes, webhook moved, new container): change the row **Status** and add a line under **Changelog** (date + one sentence).
2. **When in doubt**, check:
   - `infrastructure/docker/compose.yaml` — what `web` depends on
   - Placeholder health: `GET http://localhost:8001/health` → `"implemented": false`
   - Real APIs: `GET http://localhost:8010/health/ready`, `GET http://localhost:8011/health/ready`
3. **Do not** mark a service **Active** only because the container is healthy; it must serve **real product behavior** used by the UI or integrations.

### Changelog

| Date | Change |
|------|--------|
| 2026-11-16 | Initial version: Access + Case APIs active; four monorepo services + workers are placeholders; Woo on Access API. |

---

## Status legend

| Status | Meaning |
|--------|---------|
| **Active** | Used in production/local for real user or admin flows today. |
| **Active (job)** | Runs once per deploy or on demand (migrations, publish packs). |
| **Partial** | Some features live here; more planned elsewhere (see notes). |
| **Placeholder** | Container healthy; `implemented: false` in `/health`; no domain APIs. |
| **External** | Not in this repo’s compose; required for login or commerce. |

---

## At a glance (November 2026)

| You care about… | Use this |
|-----------------|----------|
| Browser app | **web** — port **3000** |
| Users, firms, cases list, admin platform, **WooCommerce** | **api** (Access API) — **8010** — `clarolegalApi` |
| Questionnaire, answers, admin publish/answers | **case-api** (Case API) — **8011** — `clarolegalCase` |
| Launch token / future Woo split | **entitlement-service** — not yet (see Placeholder) |
| PDF / e-sign | **document-service** — not yet |
| Email / WhatsApp | **notification-service** — not yet |

**Implemented today = 3 containers:** `web`, `api`, `case-api` (+ 2 migrate jobs on startup).

---

## Docker Compose services (`claro-legal`)

| Compose name | Container example | Host port | Code location | Status | Role today |
|--------------|-------------------|-----------|---------------|--------|------------|
| **web** | `claro-legal-web-1` | 3000 | `clarolegalnextjs/apps/web` | **Active** | Next.js UI + server BFF (`ACCESS_API_URL`, `CASE_API_URL`). |
| **api** | `claro-legal-api-1` | 8010 | `clarolegalApi` | **Active** | Access API: auth bootstrap, matters, firms, staff RBAC, admin directory, **Woo webhook** (`/api/v1/webhooks/woocommerce`). |
| **case-api** | `claro-legal-case-api-1` | 8011 | `clarolegalCase` | **Active** | Case API: questionnaire runtime, saves, admin drafts/publish, approvals, answer view/reveal. |
| **access-migrate** | `claro-legal-access-migrate-1` | — | `clarolegalApi` | **Active (job)** | Applies `public` migrations; exits. |
| **case-migrate** | `claro-legal-case-migrate-1` | — | `clarolegalCase` | **Active (job)** | Applies `case_management` migrations + publishes bundled packs if changed; exits. |
| **postgres** | `claro-legal-postgres-1` | 5432 | `infrastructure/docker/postgres` | **Partial** | DB `claro` + schemas for **placeholder** apps. **Access/Case APIs** usually use **host** DB `clarolegal` via `host.docker.internal` and `.secrets/*.env`. |
| **entitlement-service** | `claro-legal-entitlement-service-1` | 8001 | `apps/entitlement-service` | **Placeholder** | Health only. Roadmap: Woo, launch tokens, PropelAuth admin provisioning (many of these are **in Access API today**). |
| **entitlement-worker** | `claro-legal-entitlement-worker-1` | — | same | **Placeholder** | Idle worker process. |
| **case-service** | `claro-legal-case-service-1` | 8002 | `apps/case-service` | **Placeholder** | Not the questionnaire; that is **case-api** / `clarolegalCase`. |
| **case-worker** | `claro-legal-case-worker-1` | — | same | **Placeholder** | Idle worker process. |
| **document-service** | `claro-legal-document-service-1` | 8003 | `apps/document-service` | **Placeholder** | Future PDF fill, packages, e-sign webhooks. |
| **document-worker** | `claro-legal-document-worker-1` | — | same | **Placeholder** | Idle worker process. |
| **notification-service** | `claro-legal-notification-service-1` | 8004 | `apps/notification-service` | **Placeholder** | Future SES / WhatsApp. |
| **notification-worker** | `claro-legal-notification-worker-1` | — | same | **Placeholder** | Idle worker process. |

**Why placeholders still start:** `web` in compose waits for all four placeholder APIs to be healthy before starting (see `depends_on` in `compose.yaml`). They keep the **future** topology warm; they do **not** power M2 questionnaire or current Woo handling.

---

## Feature → service mapping (current vs future)

| Feature | **Active now** | **Future home** (roadmap) |
|---------|----------------|---------------------------|
| PropelAuth login (hosted) | External (PropelAuth) | — |
| Session / bootstrap user row | **Access API** + **web** | — |
| My cases / firm cases | **Access API** | — |
| Matter permissions for Case API | **Access API** (`/matters/{id}/permissions`) | — |
| Questionnaire fill / save / continue | **Case API** | Could stay in Case API or split to `case-service` |
| Admin cases list / filters | **Access API** | — |
| Admin questionnaire editor / publish | **Case API** | — |
| Admin view answers | **Case API** | — |
| WooCommerce webhook + order worker | **Access API** | May move to **entitlement-service** |
| Launch token after purchase | Partial / TBD | **entitlement-service** + **web** `/auth/launch` |
| PDF generation | — | **document-service** |
| E-sign webhooks | — | **document-service** |
| Transactional email / WhatsApp | — | **notification-service** |

When a row moves from Access API to entitlement-service (or similar), update this table and the **Changelog**.

---

## External dependencies (not Docker services in this list)

| System | Status | Used for |
|--------|--------|----------|
| **PropelAuth** | **Active** | Login, JWT for APIs |
| **WooCommerce / WordPress** | **Active** (when configured) | Orders; webhook hits **Access API** |
| **PostgreSQL (`clarolegal`)** | **Active** | Shared DB for Access + Case (schemas `public`, `case_management`) |
| AWS SES / WhatsApp / e-sign | **Future** | Notifications and signing per `PLATFORM_ARCHITECTURE.md` |

---

## Quick verification (local)

| Check | Command / URL | Expect |
|-------|----------------|--------|
| Web up | http://localhost:3000 | App loads |
| Access API | http://localhost:8010/health/ready | 200 |
| Case API | http://localhost:8011/health/ready | 200 |
| Placeholder | http://localhost:8001/health | JSON with `"implemented": false` |
| Pack publish | `docker compose run --rm case-migrate` | Logs `published:` or `nothing new` |

---

## Questionnaire content updates

Editing JSON under `clarolegalCase/app/questionnaire/packs/` does **not** change what users see until:

1. `docker compose build case-api case-migrate` (use `--no-cache` if Docker reused an old layer)
2. `docker compose run --rm case-migrate`
3. **New cases** bind to the new published version automatically.
4. **In-progress cases** stay on the old **version id** until reset or a supported upgrade path exists.

See also [TWO_API_SERVICES.md §7](./TWO_API_SERVICES.md).

---

## Production note

The same **Active** set applies conceptually: **web + Access API + Case API**. Placeholder containers are primarily a **local compose** concern. Production deploy docs should list only active images/tasks unless placeholders are intentionally included.

---

**Last reviewed:** 2026-11-16