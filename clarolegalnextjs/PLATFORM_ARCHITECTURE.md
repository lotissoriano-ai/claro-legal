# Claro Legal — full platform architecture (reference)

One-page view of **all moving parts**: WooCommerce → webhooks → PropelAuth → Next.js → case data → **PDF microservice** → e-sign → **email/WhatsApp** → security.  
Next.js folder detail: [NEXTJS_PROJECT_START_PROMPT.md](./NEXTJS_PROJECT_START_PROMPT.md). Question→PDF config: [QUESTION_TO_PDF_MAPPING.md](./QUESTION_TO_PDF_MAPPING.md).

---

## 1. System map (four Python services + Next.js + WordPress)

```mermaid
flowchart TB
  subgraph phase1 [Phase1_WordPress]
    WP[WordPress_GF_Woo]
  end
  subgraph aws [AWS_Application]
    CF[CloudFront_WAF]
    Next[Nextjs_BFF]
    Ent[entitlement_service]
    Case[case_service]
    Doc[document_service]
    Notif[notification_service]
    RDS[(PostgreSQL)]
    S3[(S3_PDFs)]
    SES[SES_Email]
    WA[WhatsApp_Meta]
  end
  PA[PropelAuth]
  Woo[WooCommerce]
  ESIGN[Esign_SaaS]

  WP --> Woo
  Woo -->|webhook_HMAC| Ent
  Ent -->|Admin_API| PA
  Ent --> Notif
  Ent --> RDS
  CF --> Next
  Next --> PA
  Next --> Ent
  Next --> Case
  Next --> Doc
  Case --> RDS
  Doc --> Case
  Doc --> S3
  Doc --> ESIGN
  Doc --> Notif
  Case --> Notif
  Notif --> SES
  Notif --> WA
  Notif --> RDS
```

| Service | Role |
|---------|------|
| **entitlement-service** | Woo webhook, order verify, PropelAuth user, launch tokens, refund revoke |
| **case-service** | Matters, answers, branching, progress, firm isolation, admin analytics API, `case_data` for PDFs |
| **document-service** | Form selection, **PDF fill** (PyMuPDF workers), package, e-sign webhooks, presigned downloads |
| **notification-service** | SES email + WhatsApp (opt-in), reminders—**delivery only** |
| **Next.js** | UI + server BFF—**no** webhook, **no** PDF engine, **no** PropelAuth Admin API from browser |

---

## 2. Payment success → PropelAuth (webhook path)

PropelAuth is **not** triggered from WooCommerce directly and **not** from the browser thank-you page.

```mermaid
sequenceDiagram
  participant Woo as WooCommerce
  participant Ent as entitlement_service
  participant WR as Woo_REST
  participant PA as PropelAuth_Admin_API
  participant N as notification_service
  participant SES as SES
  participant User as Customer
  participant Next as Nextjs

  Woo->>Ent: POST_webhook_order_updated
  Note over Ent: Verify HMAC signature idempotent event_id
  Ent->>WR: GET_order_by_id
  WR-->>Ent: status_completed billing_email line_items
  alt payment verified
    Ent->>Ent: Upsert entitlement active package_tier
    Ent->>PA: createUser_or_inviteUser email
    PA-->>Ent: propelauth_user_id
    Ent->>Ent: Store link woo_order_id to propelauth_user_id
    Ent->>Ent: Mint single_use launch_token TTL
    Ent->>N: send_access_email email lang
    N->>SES: template generic login link only
    SES->>User: email with link to auth launch
  else pending failed refunded
    Ent->>Ent: pending or revoked no launch
  end
  User->>Next: GET auth launch token
  Next->>Ent: POST launch consume server side
  Ent-->>Next: OK one time
  Next->>PA: establish session cookie
  Next->>Case: create matter on first login optional
```

**Important details**

| Topic | Design |
|-------|--------|
| Who calls PropelAuth? | **entitlement-service** only (server, API key in Secrets Manager) |
| User password | Set via PropelAuth invite / magic link / hosted reset—not in your DB |
| Launch link | `/auth/launch?token=…` on Next.js → server consumes token → session |
| Woo gets PropelAuth ID? | **No** (optional opaque support ref in order meta only) |
| Idempotency | Same webhook retry → same `woo_order_id` → no duplicate users |

---

## 3. Questionnaire answers → PDF filling (microservice flow)

PDF logic lives in **document-service**, not Next.js. Answers live in **case-service**.

```mermaid
flowchart LR
  subgraph next [Nextjs]
    W[WizardShell]
  end
  subgraph case [case_service]
    A[(answers)]
    CD[case_data_builder]
  end
  subgraph doc [document_service]
    FS[form_selection_rules]
    FM[field_maps_YAML]
    Worker[PyMuPDF_worker_SQS]
    S3[(S3)]
  end
  W -->|PATCH answers| A
  A --> CD
  W -->|POST generate| FS
  FS --> CD
  FS --> FM
  FM --> Worker
  Worker --> S3
```

**Steps when user clicks “Generate forms” (M5)**

1. Next.js (server) → `POST /matters/{id}/generate` **document-service** (user JWT forwarded).
2. **document-service** → `GET case_data` from **case-service** (normalized keys, not raw UI labels).
3. Run **form_selection.yaml** (from [Forms Classification spreadsheet](./QUESTION_TO_PDF_MAPPING.md#13-claro-workbooks--rules--maps)) → list of `template_id` (UD-1, UCS-111, …).
4. For each template, load **mappings/{template_id}.yaml** → AcroForm or overlay fill (port of [fill_engine.py](../fill_engine.py)).
5. Merge PDFs → upload to **S3** `generated/`; record hash + `config_version` in RDS.
6. Return package id → Next.js **review/package** page → presigned URLs (short TTL) after authZ check.
7. User edits answers → repeat generate; old generation kept for audit.

**Regeneration / mapping spec:** [QUESTION_TO_PDF_MAPPING.md](./QUESTION_TO_PDF_MAPPING.md) (configs A, B, C).

---

## 4. E-sign (M6) — still document-service

1. User confirms package in Next.js → `POST /matters/{id}/signing/start`.
2. **document-service** sends PDFs to e-sign vendor; embed URL returned to Next.js `/sign`.
3. Vendor webhooks → **document-service** `POST /webhooks/esign` (signed / declined / expired).
4. Final signed PDFs → S3 `signed/`; **notification-service** notified → email/WhatsApp “ready to download” (generic link).

---

## 5. Email and WhatsApp notifications

| Event | Trigger service | Channel | Content rule (SOW) |
|-------|-----------------|---------|-------------------|
| Access after payment | entitlement-service | **Email (SES)** | Generic + launch/login link; **no case PII** |
| Password / account | PropelAuth | Email (PropelAuth) | Auth provider templates |
| Questionnaire incomplete reminder | case-service eligibility → **notification-service** | Email + WhatsApp if opted in | One reminder; configurable days |
| Documents ready / signed | document-service | Email + WhatsApp if opted in | Generic + login link |
| Woo order receipts | WooCommerce | Email (WP SMTP) | Commerce only—not app case data |

**WhatsApp (M7)**

- User must opt in in **Next.js `/settings`** (phone + consent timestamp stored in **RDS**, not Next.js DB file).
- **Meta-approved templates** (EN/ES); up to ~48h approval per template—client-owned Meta Business account.
- Messages: **never** include case details, names of children, SSN—link to log in only.

**notification-service** does not decide *who* to remind; it receives `user_id` / template id / locale from entitlement, case, or document services.

```mermaid
flowchart LR
  Ent[entitlement] -->|access_granted| Notif[notification_service]
  Case[case_service] -->|reminder_due| Notif
  Doc[document_service] -->|package_ready| Notif
  Notif --> SES[SES]
  Notif --> Meta[WhatsApp_Cloud_API]
```

---

## 6. Security architecture (summary)

| Layer | Controls |
|-------|----------|
| **Edge** | CloudFront, TLS 1.2+, WAF on webhook + app, rate limits |
| **WordPress** | Separate host; minimal PII; no SSN; no app secrets |
| **Webhook** | Woo HMAC verify; idempotent store; async processing; never trust redirect URL |
| **Auth** | PropelAuth; HttpOnly cookies; middleware on `(app)` / `(admin)` / `firm` |
| **API** | RBAC every request; matter ownership server-side; firm org isolation |
| **PII** | Questionnaire + SSN in **case-service** RDS; field encryption for SSN; mask in UI |
| **Logs** | No tokens, SSN, full answers in CloudWatch; `safe-log` in Next.js |
| **S3** | Block public access; SSE-KMS; presigned URLs time-limited |
| **Secrets** | Secrets Manager; no `.env` in git; IAM least privilege per ECS task |
| **PCI** | Card data stays in payment gateway |
| **Pre-prod** | OWASP ZAP on Next + APIs; WCAG 2.1 AA (axe + keyboard) per SOW §2.11 |
| **Breach response** | Rotate secrets; revoke PropelAuth sessions; preserve audit logs; client legal on notice |

**Trust boundaries:** Browser never sees service JWTs, Woo keys, or PropelAuth Admin API key.

---

## 7. Data stores (who owns what)

| Data | Store | Service |
|------|-------|---------|
| Orders, products | Woo DB | WordPress |
| Entitlements, launch tokens, webhook events | PostgreSQL `entitlement` | entitlement-service |
| Answers, case_data, progress, firm matters | PostgreSQL `case` | case-service |
| Generation jobs, sign status | PostgreSQL `document` | document-service |
| Notification log, opt-in | PostgreSQL `notify` | notification-service |
| PDF templates & outputs | S3 | document-service |
| Login identity | PropelAuth SaaS | PropelAuth |

Single **RDS** instance with schemas is OK for MVP; strict schema ownership per service.

---

## 8. Milestone ownership (what gets built when)

| Milestone | Webhook + PropelAuth | Questionnaire | PDF microservice | E-sign | Email/WA | Next.js |
|-----------|---------------------|---------------|------------------|--------|----------|---------|
| M1 | — | — | — | — | Woo emails only | — |
| M2 | entitlement + launch | matter stub | — | — | SES access email | shell + launch |
| M3–4 | revoke on refund | case-service + wizard | — | — | — | wizard UI |
| M5–6 | — | case_data complete | document-service + SQS workers | e-sign | doc ready email | review/sign UI |
| M7–9 | — | admin analytics | — | — | WhatsApp + reminder | admin/firm |

---

## 9. What Next.js does *not* do (common gaps)

- Does **not** receive Woo webhooks  
- Does **not** call PropelAuth Admin API to create users (entitlement-service does after payment)  
- Does **not** run PyMuPDF or store court templates  
- Does **not** send WhatsApp/SES directly (notification-service)  
- Does **not** compute which forms apply (document-service + config; checklist API mirrors same rules)

---

## 10. Related docs

- [CLIENT_DELIVERABLES.md](./CLIENT_DELIVERABLES.md) — client inputs + sign-off gates  
- [M1_M2_WOO_HANDOFF.md](./M1_M2_WOO_HANDOFF.md) — order meta + webhook contract  
- [DEVELOPER_ROADMAP.md](./DEVELOPER_ROADMAP.md) — milestone order  
