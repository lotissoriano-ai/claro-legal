# document-service

FastAPI service and PyMuPDF workers for court forms.

Selects templates from `configuration/rules/form-selection`, maps normalized `case_data` through `configuration/forms/mappings`, and fills AcroForm or overlay PDFs on the document-generation worker. Stores packages in S3, records the file hash and config version, and issues short-lived presigned downloads after an authorization check.

Starts e-sign sessions and receives vendor webhooks at `app/api/webhooks/esign`. On a signed package it notifies notification-service with a generic download message. Court templates and the fill engine stay in this service.
