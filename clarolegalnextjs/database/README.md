# database

One PostgreSQL instance, four schemas. A service migrates and queries only its schema.

| Directory | Schema | Owner |
|-----------|--------|-------|
| `entitlement/` | `entitlement` | entitlement-service |
| `case/` | `case` | case-service |
| `document/` | `document` | document-service |
| `notify/` | `notify` | notification-service |

Orders and products stay in WooCommerce. Login credentials stay in PropelAuth. PDF bytes stay in S3 under document-service.
