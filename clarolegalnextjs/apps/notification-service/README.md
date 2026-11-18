# notification-service

FastAPI service for outbound email and WhatsApp.

Sends the messages it is asked to send. Callers pass a user id, template id, and locale. Templates are generic and link back to login. Message bodies do not include case facts, children's names, or SSNs.

Stores WhatsApp opt-in (phone and consent timestamp) and Meta delivery status. WhatsApp webhooks land in `app/api/webhooks/whatsapp`. Reminder scheduling is a delivery job; case-service decides who is eligible.

This service does not read questionnaire answers to choose a recipient.
