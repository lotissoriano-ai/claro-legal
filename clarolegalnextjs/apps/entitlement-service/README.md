# entitlement-service

FastAPI service for commerce and access.

Receives WooCommerce webhooks, verifies the HMAC signature, and re-fetches the order before changing state. Upserts entitlements, revokes them on refund, creates or invites the PropelAuth user through the Admin API, and mints a single-use launch token. Law-firm discounted purchase is an entitlement on the firm organization, recorded here.

After a verified payment it asks notification-service to send the generic access email. It does not send email itself and it does not store questionnaire answers.
