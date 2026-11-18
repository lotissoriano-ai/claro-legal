# Why two folders and two ports (Access API + Case API)

This document explains the **two FastAPI codebases** (`clarolegalApi`, `clarolegalCase`), **why they are separate**, and **why local development exposes two host ports** (8010 and 8011). It is the onboarding guide for developers, DevOps, and QA.

**Related (deeper detail):** [ADR 0001 — Case API is a separately deployed service](./decisions/0001-case-api-service.md)  
**Compose reference:** `clarolegalnextjs/infrastructure/docker/compose.yaml`

---

## 1. Short answer

| Question | Answer |
|----------|--------|
| Why **two folders**? | Two **independently built, deployed, and scaled** backend services with different trust boundaries and database permissions. |
| Why **two ports**? | Two processes cannot both listen on the same host port. Locally, **8010** = Access API, **8011** = Case API. |
| Is this “microservices”? | **Partially:** two real services today; the long-term plan may add more (entitlement, document, notification). Not a large mesh yet. |
| One install or two? | **One platform:** one Postgres database (`clarolegal`), one Docker Compose stack (or one cluster), **three main apps** (web + both APIs). |

---

## 2. What lives in each folder

Your workspace under `clarolegal/` typically has **three application roots**:

| Folder | Runtime | Public in local dev? | Purpose |
|--------|---------|----------------------|---------|
| **clarolegalnextjs** | Next.js (`apps/web`) | **Yes** — port **3000** | UI, locales, PropelAuth session, **BFF** (server-side calls to APIs with the user’s JWT). |
| **clarolegalApi** | FastAPI (**Access API**) | Host **8010** (optional; mainly for Postman/debug) | Accounts, firms, staff RBAC, **case records** (`matters`), packages, entitlements, **WooCommerce** webhooks, admin platform APIs. |
| **clarolegalCase** | FastAPI (**Case API**) | Host **8011** (optional) | Questionnaire **configuration**, **answers**, progress, autosave, admin draft/publish, customer approvals, test binding, encrypted sensitive fields. |

The browser **never** calls 8010 or 8011 in the intended production path. Only **Next.js server code** (and tools like Postman) call those APIs.

---

## 3. Reasons for splitting into two services (not one giant FastAPI app)

### 3.1 Security and least privilege (database)

Both APIs connect to the **same PostgreSQL database name** (`clarolegal`), but **different schemas and roles**:

| API | Schema | Typical DB role | Writes |
|-----|--------|-----------------|--------|
| Access API | `public` | `access_app` | Users, firms, matters metadata, commerce, staff grants |
| Case API | `case_management` | `case_app` (+ config writer for publish) | Questionnaire versions, answers, audit for case domain |

Each service is granted only the tables it needs. The Case API **does not** read `app_users` or Woo tables; the Access API **does not** read answer ciphertext. That limits damage if one runtime role is compromised.

See ADR 0001 for the full privilege model and integration tests (`role_permissions_check.py`).

### 3.2 Clear ownership of “case” vs “questionnaire”

- **Access API** owns the **case row** (`matters`): client name, status lifecycle (`draft` → `in_progress` → …), owner (individual or firm), entitlement link.
- **Case API** owns **what happens inside the questionnaire**: binding a version, saving answers, progress, continue/finish.

The Case API **does not create or delete matters**. It only stores `matter_id` as a UUID reference (no cross-schema foreign key, so deployments stay loosely coupled).

### 3.3 Authorization always goes through Access

Before any questionnaire read/write, the Case API calls the Access API, for example:

`GET /api/v1/matters/{id}/permissions`

Outcomes:

- Invalid token → **401**
- Case hidden from user → **404**
- Wrong action or lifecycle → **403**
- Access API down/malformed → **503** (Case API does **not** grant access)

So “who may edit this case?” is **one place** (Access API), not duplicated in Case API SQL.

### 3.4 Different operational profiles

| Concern | Access API | Case API |
|---------|------------|----------|
| Traffic spikes | Woo webhooks, admin lists, auth bootstrap | Autosave, large PATCH payloads, questionnaire GET |
| Secrets | DB, Woo, PropelAuth-related config | DB, **`CASE_ANSWER_KEY`** (encryption), config writer |
| Scale / restart | Can restart for commerce without dropping questionnaire sessions | Can scale questionnaire workers independently |

### 3.5 Deploy and migrate separately

- **Access migrations:** `clarolegalApi` → `access-migrate` job → `public` schema.
- **Case migrations:** `clarolegalCase` → `case-migrate` job → `case_management` schema.

Each service records its own checksum history in `schema_migrations` with advisory locking so two containers do not race (see ADR 0001).

---

## 4. Why two ports (8010 and 8011)

### 4.1 Inside each container

Both FastAPI apps listen on **port 8000** inside the container (Uvicorn default). That is normal for Docker: **internal** port is the same; **published** ports differ on the host.

### 4.2 On your machine (Docker Compose)

From `infrastructure/docker/compose.yaml`:

```text
api (Access API)      host 8010  →  container 8000
case-api (Case API)   host 8011  →  container 8000
web (Next.js)         host 3000  →  container 3000
```

**Why publish two host ports?**

1. **Two processes** — you need two listeners on the host if you hit APIs directly (Postman, curl, debugging).
2. **Stable convention** — team documentation and Postman env use 8010 / 8011 consistently.
3. **Next.js does not use host ports in Compose** — the web container uses **Docker DNS names**:

   - `ACCESS_API_URL=http://api:8000`
   - `CASE_API_URL=http://case-api:8000`

   On the Docker network, each service name resolves to its own container; both use `:8000` internally without conflict.

### 4.3 Production

Public internet traffic should hit **only** the web tier (e.g. CloudFront → Next.js). Access and Case APIs use **private** service URLs (same idea as `http://api:8000` in Compose). You typically **do not** expose 8010/8011 on the public load balancer.

Case API must have **`ACCESS_API_URL`** pointing at the internal Access API base URL for permission checks.

---

## 5. Request flow (who calls whom)

```mermaid
flowchart LR
  Browser[Browser]
  Web[Next.js_web_3000]
  Access[Access_API_8010]
  Case[Case_API_8011]
  PG[(PostgreSQL_clarolegal)]

  Browser -->|HTTPS| Web
  Web -->|JWT| Access
  Web -->|JWT| Case
  Case -->|JWT_permissions_check| Access
  Access --> PG
  Case --> PG
```

**Examples**

| User action | Next.js calls | Notes |
|-------------|---------------|--------|
| Login / session | PropelAuth + Access bootstrap | Cookie on web |
| My cases list | Access API | `/api/v1/me/matters`, firm matters |
| Open questionnaire | Case API BFF | `/api/matters/{id}/questionnaire/*` proxies to Case |
| Admin → Cases | Access API | List matters, filters |
| Admin → Activate questionnaire | Case API | test-designation / test-binding; list bindings |
| Admin → View answers | Case API | masked/reveal with staff permissions |
| Woo order paid | **Access API** (webhook) | `POST /api/v1/webhooks/woocommerce` |

---

## 6. API surface split (cheat sheet)

### Access API (`clarolegalApi`) — platform & commerce

- Auth bootstrap, `/api/v1/me/*`, matter **metadata** and **permissions**
- Firm matters, entitlements (via admin/commerce)
- Staff RBAC, admin users/firms/matters/**entitlements**, audit (access side)
- **WooCommerce** webhook and provisioning worker

### Case API (`clarolegalCase`) — questionnaire engine

- Matter questionnaire: start, state, save, continue, effective answers
- Admin: questionnaires, drafts, publish, customer approvals, test bind
- Admin: answer view/reveal, case questionnaire audit
- `GET /api/v1/admin/matter-questionnaires` (binding status for admin UI)

Full endpoint tables: ADR 0001 (Case) and `app/main.py` in each repo.

---

## 7. Local development (one stack)

### 7.1 Start everything

From `clarolegalnextjs/` (copy `.env.example` → `.env` first):

```text
docker compose --env-file .env -f infrastructure/docker/compose.yaml up -d --build
```

All public URLs, PropelAuth settings, and API base URLs live in **gitignored `.env` only** — not in `compose.yaml` or the Dockerfile. `.env.example` lists keys with **blank** values (comment block shows local Docker examples). Rebuild `web` after changing `NEXT_PUBLIC_*`.

Order enforced by Compose:

1. `access-migrate` → `api` healthy
2. `case-migrate` → `case-api` (also waits for `api` healthy)
3. `web` after both APIs healthy

### 7.2 Secrets (not in `.env` for DB passwords)

| File | Used by |
|------|---------|
| `.secrets/migrate-db.env` | migrate jobs only |
| `.secrets/access-db.env` | Access API |
| `.secrets/case-db.env` | Case API runtime |
| `.secrets/case-crypto.env` | Case API (`CASE_ANSWER_KEY`) |
| `.secrets/case-config-db.env` | Case config writer (publish) |

Create DB roles: `python -m app.provision_roles` in **clarolegalApi** (documented in ADR 0001).

### 7.3 Postman / direct API tests

| Service | Local base URL |
|---------|----------------|
| Access API | `http://localhost:8010` |
| Case API | `http://localhost:8011` |
| Web | `http://localhost:3000` |

Use a PropelAuth bearer token (admin or test user) on both APIs.

---

## 8. Server / production management

| Task | Access API | Case API | Web |
|------|------------|----------|-----|
| Build context | `clarolegalApi/` | `clarolegalCase/` | `clarolegalnextjs/apps/web` |
| Migrate job | access-migrate | case-migrate | — |
| Health check | `/health/ready` | `/health/ready` | app health route |
| Scale independently | Yes | Yes | Yes |
| Shared dependency | — | **Requires Access API** for permissions | Requires both APIs |

**Deploy order (safe default):**

1. Run both migrate jobs on the target database.
2. Deploy / roll **Access API**.
3. Deploy / roll **Case API** (with `ACCESS_API_URL` set).
4. Deploy **web** with `ACCESS_API_URL` and `CASE_API_URL` for the environment.

Credentials and encryption keys belong in a **secret manager** in production, not in git.

---

## 9. Relationship to the “four Python services” in docs

The monorepo also defines **placeholder** containers (`entitlement-service`, `case-service`, `document-service`, `notification-service`) that only return `/health` with `implemented: false`.

**Today’s implemented backends** are:

- **Access API** = much of what the roadmap labels “entitlement” + platform admin (Woo already in Access API).
- **Case API** = questionnaire runtime + admin editor, not the placeholder `case-service` container.

When the platform grows, logic may **move** from these two services into smaller services; the **two-folder split** is the current production boundary, not the final microservice count.

---

## 10. FAQ

**Why not one FastAPI repo?**  
You would merge two DB permission models, two migration pipelines, and two scaling profiles into one deployment blast radius. The split keeps questionnaire crypto and churn isolated from commerce and account admin.

**Why three folders if only two ports for APIs?**  
Next.js is the third deployable. It is not on 8010/8011; it orchestrates calls to both.

**Can Case API run without Access API?**  
No for real traffic: permission checks will fail with **503** and no reads/writes proceed.

**Do we need two databases?**  
Not for MVP: **one RDS / one `clarolegal` database**, two **schemas**. Stricter isolation later can be a separate decision.

**Where is WooCommerce documented?**  
`clarolegalApi/docs/WOOCOMMERCE_WEBHOOK.md` and Postman under `clarolegalApi/postman/`.

---

## 11. Document map

| Document | Content |
|----------|---------|
| [RUNTIME_STACK_STATUS.md](./RUNTIME_STACK_STATUS.md) | **Which containers are active vs placeholder** (update when stack changes) |
| **This file** | Folders, ports, reasons, local vs prod |
| [0001-case-api-service.md](./decisions/0001-case-api-service.md) | ADR: permissions, runtime, crypto, migrations, pools |
| [service-boundaries.md](./service-boundaries.md) | Long-term service map (includes placeholders; see §9 above) |
| [PLATFORM_ARCHITECTURE.md](../../PLATFORM_ARCHITECTURE.md) | Full platform vision (PDF, notify, etc.) |
| `clarolegalApi/README.md` | Quick start → links here |
| `clarolegalCase/README.md` | Quick start → links here |

**Last updated:** November 2026 (reflects Access + Case split, ports 8010/8011, Woo on Access API).