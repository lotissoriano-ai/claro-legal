# case-service

FastAPI service for matters and questionnaire state.

Owns matters, answers, branching, validation, progress, autosave, resume, firm registration and isolation, callback requests, and the admin analytics API. Builds normalized `case_data` for document-service. Questionnaire definitions are loaded from `configuration/questionnaire` and `configuration/rules`.

Decides when an incomplete questionnaire is due a reminder and calls notification-service with a user id, template id, and locale. It does not talk to SES or WhatsApp, and it does not fill PDFs.
