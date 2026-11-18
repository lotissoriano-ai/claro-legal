# 0001 Case API is a separately deployed questionnaire service

Status: accepted, November 2026

**Onboarding (folders, ports 8010/8011, deploy):** [TWO_API_SERVICES.md](../TWO_API_SERVICES.md)

## Decision

The questionnaire runs in its own FastAPI service, the Case API (`clarolegalCase`, host port 8011). It is built, deployed and scaled separately from the Access API (`clarolegalApi`, host port 8010). The browser never calls either service directly. Next.js server code forwards the caller's PropelAuth bearer token.

## Ownership

| Area | Owner | Storage |
|------|-------|---------|
| Identity link, firms, memberships, packages, entitlements, cases (`matters`) | Access API | `public` schema in `clarolegal` |
| Questionnaire configuration, answers, progress | Case API | `case_management` schema in `clarolegal` |

Each service writes only its own schema. The Case API has no grants on Access API tables, and the Access API has none on `case_management`.

## Identity

PropelAuth owns sign-in. It stores the password, runs login, logout, password reset and the hosted login pages, and issues the access token. This application does not have a password table and never receives the password.

What remains here:

| Step | Owner |
|------|--------|
| Email and password, session cookie, login and logout pages | PropelAuth |
| Proof that the token is valid | PropelAuth, checked by both APIs |
| Local account row, email copy, firm, case and permission | Access API, created on first sign-in from the token |
| Questionnaire, answers and progress | Case API |

`auth_identities` stores the PropelAuth user id. It is the link, not a credential.

## Case references

The Access API owns the case record and its lifecycle. The Case API does not create, copy or delete cases.

- Case API tables store the existing `matters.id` UUID as `matter_id`. A case has at most one questionnaire row (`matter_questionnaires.matter_id` is the primary key), so starting it twice cannot create a second record.
- There is no foreign key across schemas. A foreign key would need the Case API role to hold `REFERENCES` on an Access API table, which couples the two deployments.
- Before reading or writing any case data, the Case API asks the Access API about that case for the signed-in user (`GET /api/v1/matters/{id}/permissions`). The answer covers existence, lifecycle state and per-action permission (view, edit, generate, download).
- Case data is never accepted or returned without a fresh check. Permissions are not cached across requests.

## Authorization outcomes

| Situation | Case API response |
|-----------|-------------------|
| No or invalid bearer token | 401 |
| Access API says the case does not exist or the user cannot see it | 404 |
| Access API says the user may see the case but not do this action, or the case state forbids it | 403 |
| Access API times out, errors, redirects, or returns a malformed answer | 503, nothing is read or written |

An unavailable Access API never results in access being granted.

## Case API endpoints

Every route that includes `{matter_id}` declares the permission it needs. A unit test fails if one does not.

| Endpoint | Permission | Result |
|----------|------------|--------|
| `GET /api/v1/matters/{id}/access` | view | case status, revision and the four action flags |
| `GET /api/v1/matters/{id}/questionnaire` | view | `started: false`, or the bound version with its structure and lookup items |
| `POST /api/v1/matters/{id}/questionnaire` | edit | 201 when it binds the case to the current published version, 200 if the case was already bound |
| `GET /api/v1/matters/{id}/questionnaire/state` | view | shown entries (steps per item, group lists), questions with options, rendered labels, stored answers with valid and reason, progress, revision, resume entry |
| `PATCH /api/v1/matters/{id}/questionnaire/answers` | edit | atomic save (see below); 200 with saved, invalidated, restored, created and removed items, and the new state |
| `POST /api/v1/matters/{id}/questionnaire/continue` | edit | checks one shown entry at the caller's revision; 200 with the next entry, 422 `ANSWERS_INCOMPLETE` with field errors, 409 stale revision, 404 entry not shown |
| `GET /api/v1/matters/{id}/questionnaire/answers/effective` | view | only answers that count now; sensitive values masked |

The Access API applies lifecycle rules to each action. View is allowed in every state, edit in draft, in progress and review ready, generate in review ready, and download in complete. Each action also needs an active, unexpired entitlement whose package grants that action.

## Questionnaire configuration

- Versions, sections, steps, questions, options, repeat groups, lookup bindings and dependencies are stored in `case_management`. Composite foreign keys on `(id, version_id)` keep every row inside its own version.
- Triggers refuse any change to a published or retired version, including changes made by the migration role. A published version can only move to retired. A case can only bind to a published version.
- Publishing validates the pack, writes a draft, reads it back, confirms the stored copy has the same checksum, validates it again, records its dependencies, and only then publishes. All of this happens in one transaction.
- Structures are cached in process by version ID and checksum.
- `case_app` can only read configuration. Bundled packs are published by `case-migrate`. An admin editor will need its own write path.

## Questionnaire runtime

- **Resolution.** `app/questionnaire/engine.py` is pure. It walks the pinned version's steps in order. A repeat group becomes a list entry followed by its steps once per item, and child groups repeat inside each parent item. Rules read only effective answers: the question is shown, the value is valid, and the item is live. Every stored answer keeps two separate flags, applicable and valid. Changing an earlier answer never deletes a later one; it stops counting until it applies and is valid again. GET requests resolve live and never write.
- **Save order.** The save:
  1. locks the `matter_questionnaires` row;
  2. looks up the idempotency key, returning the stored result for the same request and 422 `IDEMPOTENCY_KEY_REUSED` for a different one;
  3. compares `base_revision`, returning 409 `REVISION_CONFLICT` with the current revision on a mismatch;
  4. adds and removes items (removal includes child items) and writes the answers;
  5. bumps the revision once, recomputes every flag and stores the progress snapshot tagged with that revision;
  6. records the request.

  Any bad change returns 422 and rolls back the whole save. Because the replay check comes before the revision check, a client whose response was lost can resend the same request and get the original result.
- **Storage.** Answers have one row per question and item. Cleared answers keep their row with no value, removed items keep their row with `removed_revision`, and `case_app` cannot delete either. Triggers refuse:
  - plaintext for a sensitive type;
  - ciphertext for any other type;
  - answers for questions that take none;
  - an answer whose item belongs to another group or case;
  - a part without a parent item;
  - rewriting a stored save.
- **Sensitive answers.** These are encrypted with AES-256-GCM. The associated data is case:question:item, so a value copied to another row will not open. The key comes from `CASE_ANSWER_KEY` (`.secrets/case-crypto.env` locally, a secret manager in production), and the Case API refuses to start without it. Responses show only `{"is_set": true}`. Rules may only test whether a sensitive answer exists, and labels may not display one; the validator enforces both. Request fingerprints are HMAC-SHA-256 under a key derived from the same secret, so a stored fingerprint cannot be used to guess a value. Key rotation is not built yet; `value_key_id` records which key sealed each value.
- **Dates.** Date rules use the server's UTC date.
- **Save request retention.** `save_requests` grows by one row per save, and no retention job exists yet.

## Web BFF

The browser talks only to Next.js route handlers under `/api/matters/{id}/questionnaire`. These forward the signed-in user's PropelAuth access token to the Case API, which still authorizes every request. The handlers:

- accept only UUID case ids;
- refuse writes unless the `Origin` is this app and the `x-claro-csrf: 1` header is present. A cross-site `Sec-Fetch-Site` is also refused;
- cap request bodies at 256 KB and stop an upstream call after 10 seconds (504 `UPSTREAM_TIMEOUT`);
- never follow upstream redirects;
- mark every response `no-store`.

The client autosaves 0.8 seconds after typing stops and keeps one save in flight. A network failure, 502, 503 or 504 is retried with the same idempotency key and body. A conflict reloads the state and saves the local edits again on the new revision. "Save and exit" waits for the save before leaving, and leaving with unsaved changes asks first. Hiding the tab sends a final save. Resume opens the saved resume entry if it is still shown, otherwise the first incomplete one.

## Migrations

Each service applies its own checksummed SQL files and records them in `public.schema_migrations`. All runners, of every service, take one PostgreSQL advisory transaction lock before touching `schema_migrations`. Two instances of the same service cannot apply the same migration at once, and two services cannot create the bookkeeping table at the same time.

The live check is `clarolegalApi/tests/integration/migration_lock_check.py`. Two runners of one service with a 2-second migration: one applied it, the other waited 2.05 seconds and then skipped, and one row was recorded. Two different services: the second finished after 4.07 seconds, so the migrations did not overlap.

One run is one explicit transaction. The runner refuses an autocommit connection or one already inside a transaction. It then opens `conn.transaction()`, takes the lock, checks the history, and sends each pending file whole, as a single batch, to PostgreSQL. A failure in any file rolls back every file in that run along with its bookkeeping rows. The runner does not split SQL, so dollar-quoted function bodies, semicolons inside strings and comments need no special handling. This replaced the earlier line-based splitter and its parsing limits.

The runner refuses to start when:

- an applied file is missing from disk;
- an applied file's checksum changed;
- a pending file sorts before the newest applied file.

Migrations are forward-only. Fixes go in a new file.

Files may not contain:

- transaction control (`BEGIN`, `COMMIT`, `ROLLBACK`, `SAVEPOINT`, `RELEASE`, `START TRANSACTION`, `PREPARE TRANSACTION`) outside function bodies;
- `CONCURRENTLY`, which cannot run inside a transaction;
- destructive statements (`DROP DATABASE`/`SCHEMA`/`TABLE`, `TRUNCATE`, `DELETE FROM`).

These checks are text matches, not a SQL parser. Each run is still atomic. A banned word inside a string literal is also refused, which is the safe direction. Something like `CREATE INDEX CONCURRENTLY` needs its own reviewed, out-of-band procedure.

`clarolegalApi/tests/integration/migration_history_check.py` tested these cases on the live server:

- a failing second file left no trace of the first;
- a runner inside an open transaction was refused;
- files with `$$` and `$tag$` bodies and semicolons in strings applied whole;
- a missing file, a changed file and an out-of-order file were each refused.

## Database roles

| Role | Used by | Can do |
|------|---------|--------|
| migration role (local: `postgres`) | `access-migrate` and `case-migrate` one-shot jobs, role provisioning | DDL, seeding, grants |
| `access_app` | Access API runtime | `SELECT`, `INSERT`, `UPDATE` on the Access tables it uses, no `DELETE`, read-only on `firms`, `package_versions` and `schema_migrations` |
| `case_app` | Case API runtime | DML on `case_management` tables and sequences (default privileges cover future ones), except: read-only on configuration, no `DELETE` on case bindings, answers and repeat items, insert-only on save requests; read-only on `schema_migrations`, nothing on Access tables |

- Both runtime roles are `LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION NOBYPASSRLS NOINHERIT`, with `CONNECTION LIMIT 12`. In `clarolegal` they also get `statement_timeout` 15s, `lock_timeout` 5s and `idle_in_transaction_session_timeout` 30s.
- They own no objects and cannot create objects in any schema. A runtime refuses to start if its role is privileged, owns objects, or sees a pending or changed migration.
- `python -m app.provision_roles` generates the passwords. They are stored only in the gitignored `.secrets/access-db.env` and `.secrets/case-db.env`, and are sent to PostgreSQL as SCRAM verifiers. The web container gets no database credentials. In production, the migration role should be a non-superuser owner role, and all three credentials should come from a secret manager.
- PostgreSQL grants `CONNECT` and `TEMP` on every database to `PUBLIC`. That was not changed. Rules in `pg_hba.conf` limit only `access_app` and `case_app` to the `clarolegal` database. A backup is at `pg_hba.conf.bak-clarolegal-20261110`. Before the rule, both roles could connect to all 24 other databases on the server, but could read no table and create nothing there. After the rule they reach none. The rule does not affect other roles.

## Connection budget

Measured on the local server: `max_connections` is 100 and `superuser_reserved_connections` is 3. The server also hosts 24 other databases, and at measurement one of them had one open client connection.

| Use | Maximum connections | Notes |
|-----|---------------------|-------|
| Access API pool | 8 | 1 process, `DB_POOL_MAX_CAP` 8 |
| Case API pool | 8 | 1 process, `DB_POOL_MAX_CAP` 8 |
| Application pools combined | 16 | the only figure the pool settings control |
| Migration runs | 2 | one per service while it starts, serialized by the lock |
| Administration (pgAdmin, psql) | 5 | operator sessions |
| Background workers | 0 today | document generation and reminders will need their own budget |
| Superuser reserve | 3 | set by PostgreSQL |
| Other databases on this server | remaining 74 | not managed by this project |

Every additional replica or worker process of a service adds its pool maximum again. Before adding one, set `UVICORN_WORKERS` and `DB_POOL_SERVICES` so that `pool_max_size` divides the budget across all processes, or lower `DB_POOL_MAX_CAP`. In production, each runtime role also gets a PostgreSQL `CONNECTION LIMIT`, so one service cannot use up the server.
