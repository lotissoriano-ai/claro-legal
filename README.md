# Claro Legal — web app

Next.js UI and BFF on **http://localhost:3000**. It calls the **backend** Access API (**8010**) and Case API (**8011**).

---

## After you clone

1. `cd` into this repository root (folder with `package.json` and `clarolegalnextjs/`).
2. Ensure **backend APIs are healthy** — see [clarolegal_backend README](https://github.com/jinal09-codaemon/clarolegal_backend/blob/main/README.md).
3. Create `.env` from `.env.example`.
4. Pick **with Docker** or **without Docker** below.
5. Verify sign-in and health endpoints.

**Migrations and demo logins** (individual, SuperAdmin, law firm) are owned by the **backend** repo — the web app only needs healthy **8010** / **8011**. See [Database migrations & questionnaire](https://github.com/jinal09-codaemon/clarolegal_backend/blob/milestone2_split_repos_local_docker/README.md#database-migrations--questionnaire) and [Local demo users](https://github.com/jinal09-codaemon/clarolegal_backend/blob/milestone2_split_repos_local_docker/README.md#local-demo-users-propelyauth--questionnaire) there first.

---

## Prerequisites (both setups)

| Requirement | Notes |
|-------------|--------|
| **Backend running** | http://localhost:8010 and http://localhost:8011 `/health/ready` return 200 |
| **PropelAuth** | Same test tenant as backend; Frontend Integration allows `http://localhost:3000` and callback `http://localhost:3000/api/auth/callback` |
| **Test account** | From your team — not in git |

**With Docker only:** Docker Desktop (Compose v2).

**Without Docker only:** [Node.js 20.9+](https://nodejs.org/) (see `clarolegalnextjs/package.json` `engines`).

---

## Repository layout

```text
clarolegal_app/
  .env                    ← from .env.example (gitignored)
  clarolegalnextjs/
    apps/web/             ← Next.js app (+ Dockerfile)
  infrastructure/docker/compose.yaml
  package.json
```

---

## One-time environment (Docker and native)

From the **app repo root**:

```powershell
copy .env.example .env
```

Edit `.env`:

| Variable | Typical local value |
|----------|---------------------|
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` |
| `APP_PUBLIC_URL` | `http://localhost:3000` |
| `NEXT_PUBLIC_AUTH_URL` | Same as backend PropelAuth URL |
| `PROPELAUTH_REDIRECT_URI` | `http://localhost:3000/api/auth/callback` |
| `PROPELAUTH_API_KEY` | PropelAuth dashboard |
| `PROPELAUTH_ADMIN_API_KEY` | If your flows need it |
| `PROPELAUTH_VERIFIER_KEY` | Public verifier key |
| `ACCESS_API_URL` | `http://localhost:8010` |
| `CASE_API_URL` | `http://localhost:8011` |

Optional: `NEXT_PUBLIC_WOO_SHOP_URL` / `NEXT_PUBLIC_WOO_CHECKOUT_URL` for shop links on the landing page.

---

## Setup with Docker (recommended)

Backend stack must already be up on the host (8010 / 8011).

**Start web container:**

```powershell
npm run stack:up
```

Same as:

```powershell
docker compose --env-file .env -f infrastructure/docker/compose.yaml up -d --build
```

Inside the container, compose sets `ACCESS_API_URL` and `CASE_API_URL` to `http://host.docker.internal:8010` and `8011` so the BFF can reach APIs on your machine.

**Rebuild** after changing any `NEXT_PUBLIC_*` value:

```powershell
npm run stack:up
```

**Stop:**

```powershell
npm run stack:down
```

**Status:**

```powershell
npm run stack:ps
```

---

## Setup without Docker (native Node)

Use this for fast UI iteration with `next dev`. Backend can run in Docker or natively as long as **8010** and **8011** answer on localhost.

1. Install dependencies for the web app:

```powershell
cd clarolegalnextjs\apps\web
npm install
```

2. Point Next.js at the same variables as the repo root `.env`:

```powershell
copy ..\..\..\.env .env.local
```

(Path assumes you are in `clarolegalnextjs/apps/web` and `.env` lives in the app repo root. Adjust if your layout differs.)

3. Start the dev server:

```powershell
npm run dev
```

App listens on **http://localhost:3000**.

`ACCESS_API_URL` and `CASE_API_URL` in `.env.local` must stay `http://localhost:8010` and `http://localhost:8011`.

**Production-like local run (optional):**

```powershell
npm run build
npm run start
```

---

## Database migrations & questionnaire (via backend)

The Next.js app does **not** run SQL migrations. All schema + seed + questionnaire publish happens in **clarolegal_backend**:

| Step | Where |
|------|--------|
| Access SQL + demo entitlements / firm seed | `clarolegalApi` — `access-migrate` or `python -m app.migrate_job` |
| Case SQL + publish questionnaire packs | `clarolegalCase` — `case-migrate` or `python -m app.migrate_job` |

**Docker:** in the backend repo, `npm run stack:up` runs both jobs before APIs start. To re-run after `git pull`:

```powershell
cd <clarolegal_backend>
docker compose --env-file .env -f infrastructure/docker/compose.yaml run --rm access-migrate
docker compose --env-file .env -f infrastructure/docker/compose.yaml run --rm case-migrate
```

**Without Docker:** same backend repo — run both `migrate_job` commands (see backend README).

Then start or restart this app (`npm run stack:up` or `npm run dev`).

---

## Local demo users & questionnaire (web)

Prerequisites: backend migrations finished (Case migrate printed `published:`), backend **8010/8011** up, PropelAuth users created for the emails below (passwords from your team — not in git).

| Persona | Email | Where in the app |
|---------|--------|------------------|
| **SuperAdmin** | `admin.local@codaemonsoftwares.com` | Sign in → Admin console (entitlements, staff, etc.) |
| **Individual** | `claro.local@codaemonsoftwares.com` | Sign in → client dashboard → matter → **questionnaire wizard** |
| **Law firm** | `law.firm.local@codaemonsoftwares.com` | Sign in → **`/en/firm/matters`** — demo seed includes client names **Alex Rivera** & **Jordan Lee**; new purchases use **Add client** after slot grants (backend Postman docs) |

Sign-in URL: **http://localhost:3000/en/sign-in**

If the wizard is empty or 503: Case API not healthy, case migrate not run, or missing `CASE_ANSWER_KEY` — fix in backend README.

Optional Woo + Postman flows (individual `claro.local`, firm slots): backend `clarolegalApi/docs/M2_DEMO_HANDOFF.md` and `postman/LAW_FIRM_CLIENT_MATTERS.md`.

---

## Verify

| Check | Expected |
|-------|----------|
| http://localhost:3000/api/health | HTTP 200 |
| http://localhost:3000/en/sign-in | Sign-in page loads |
| After login (individual) | Dashboard with matter; questionnaire sections load |
| After login (firm) | Firm matters list |
| After login (SuperAdmin) | Admin navigation available |

---

## Mixing Docker and native

| Web | Backend | Notes |
|-----|---------|--------|
| Docker | Docker or native on host | Default compose; APIs on host via `host.docker.internal` |
| Native `npm run dev` | Either | `.env.local` uses `localhost:8010` / `8011` |
| Docker | Not running | Sign-in or API calls fail — start backend first |

---

## Troubleshooting

| Symptom | What to check |
|---------|----------------|
| Sign-in works, APIs fail | Backend `npm run stack:up` or native uvicorn on 8010/8011 |
| 503 on questionnaire | Case API on 8011; migrations + `CASE_ANSWER_KEY` on backend |
| Redirect / session errors | PropelAuth Frontend Integration URLs; restart dev server after `NEXT_PUBLIC_*` changes |
| Docker web cannot reach APIs | Backend on host; Windows/Mac `host.docker.internal` (compose adds `extra_hosts`) |
| “No active purchase” | Fresh DB / entitlements — see backend docs and team seed notes |

---

## Related

- Backend setup (Docker + native): [clarolegal_backend README](https://github.com/jinal09-codaemon/clarolegal_backend/blob/main/README.md)