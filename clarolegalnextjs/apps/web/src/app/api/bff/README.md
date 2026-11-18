# BFF

Each folder is a proxy to one backend capability. Handlers authenticate the session, forward the user JWT, and return the UI-shaped response.

There is no `webhooks` segment here. WooCommerce calls entitlement-service, the e-sign vendor calls document-service, and WhatsApp calls notification-service.
