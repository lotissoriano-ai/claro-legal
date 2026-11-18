# apps/web

Next.js UI and backend-for-frontend.

Routes under `src/app/[locale]` cover the public access and callback pages, the customer matter wizard, the law-firm workspace, and admin. `src/app/[locale]/(public)/auth/launch` consumes the one-time launch token. `src/app/[locale]/(customer)/account/settings` collects WhatsApp opt-in; the consent record is stored by notification-service.

`src/app/api/bff/*` forwards the caller session to entitlement, case, document, and notification services. Those handlers stay thin: authenticate, authorize the route, proxy, and shape the response for the UI.

Session cookies and route permissions live in `src/lib/auth`. HTTP clients for the four services live in `src/lib/clients`.

The entitlement, case, document, and notification containers are placeholders. Their health response includes `implemented: false` and is not evidence that webhooks, questionnaires, PDFs, or notifications work. Account access is the FastAPI service in `clarolegalApi`. Case and questionnaire work is the FastAPI service in `clarolegalCase`.
